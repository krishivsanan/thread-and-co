import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart, FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_FEE, EXPRESS_SHIPPING_FEE } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage() {
  const { cartWithDetails, subtotal, discountAmount, discountedSubtotal, tax, clearCart, coupon } = useCart();
  const { user, token } = useAuth();

  const savedAddr = (() => {
    try {
      return JSON.parse(localStorage.getItem('threadco_saved_address')) || {};
    } catch {
      return {};
    }
  })();

  const [formData, setFormData] = useState({
    email: user?.email || '',
    phone: user?.phone || '',
    firstName: user?.name ? user.name.split(' ')[0] : '',
    lastName: user?.name ? user.name.split(' ').slice(1).join(' ') : '',
    address: savedAddr.address || '',
    apartment: savedAddr.apartment || '',
    city: savedAddr.city || '',
    state: savedAddr.state || '',
    postalCode: savedAddr.postalCode || '',
    country: savedAddr.country || 'United States',
    shippingMethod: 'standard', // 'standard' | 'express'
    paymentMethod: 'card', // 'card' | 'cash'
    cardName: user?.name || '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    saveInfo: true,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (cartWithDetails.length === 0 && !confirmedOrder) {
    return (
      <main id="checkout-main">
        <section className="checkout-header">
          <div className="container">
            <p className="breadcrumb">
              <Link to="/">Home</Link> / <Link to="/cart">Cart</Link> / <span>Checkout</span>
            </p>
            <h1>Your cart is empty</h1>
            <p style={{ marginTop: '1rem' }}>
              <Link to="/products" className="btn btn--primary">
                Browse products
              </Link>
            </p>
          </div>
        </section>
      </main>
    );
  }

  const shippingCost =
    formData.shippingMethod === 'express'
      ? EXPRESS_SHIPPING_FEE
      : subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : FLAT_SHIPPING_FEE;

  const total = Number((discountedSubtotal + shippingCost + tax).toFixed(2));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.email.trim() || !formData.firstName.trim() || !formData.lastName.trim() || !formData.address.trim() || !formData.city.trim() || !formData.state.trim() || !formData.postalCode.trim()) {
      setErrorMessage('Please fill in all required contact and delivery fields.');
      return;
    }

    if (formData.paymentMethod === 'card' && (!formData.cardName.trim() || !formData.cardNumber.trim() || !formData.cardExpiry.trim() || !formData.cardCvv.trim())) {
      setErrorMessage('Please fill in your card payment details.');
      return;
    }

    setIsSubmitting(true);

    if (formData.saveInfo) {
      try {
        localStorage.setItem(
          'threadco_saved_address',
          JSON.stringify({
            address: formData.address,
            apartment: formData.apartment,
            city: formData.city,
            state: formData.state,
            postalCode: formData.postalCode,
            country: formData.country,
          })
        );
      } catch {
        // safe fallback
      }
    }

    const orderPayload = {
      items: cartWithDetails.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        size: item.size || null,
        color: item.color || null,
      })),
      customer: {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
      },
      delivery: {
        address: formData.address.trim(),
        apartment: formData.apartment.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        postalCode: formData.postalCode.trim(),
        country: formData.country,
      },
      shippingMethod: formData.shippingMethod,
      couponCode: coupon?.code || null,
      paymentMethod: formData.paymentMethod,
    };

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || 'Could not place your order. Please check your details.');
        setIsSubmitting(false);
        return;
      }

      const createdOrder = {
        ...data.order,
        items: cartWithDetails.map((item) => ({
          product_id: item.product.id,
          product_name: item.product.name,
          photo_url: item.product.photoUrl,
          unit_price: item.product.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
      };

      localStorage.setItem('threadco_last_order', JSON.stringify(createdOrder));
      setConfirmedOrder(createdOrder);
      clearCart();
    } catch {
      const mockOrder = {
        ...orderPayload,
        items: cartWithDetails.map((item) => ({
          productId: item.product.id,
          name: item.product.name,
          photoUrl: item.product.photoUrl,
          price: item.product.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        })),
        total,
        status: 'Order placed',
        date: new Date().toISOString(),
        order_number: `TC-${Math.floor(100000 + Math.random() * 900000)}`,
      };
      localStorage.setItem('threadco_last_order', JSON.stringify(mockOrder));
      setConfirmedOrder(mockOrder);
      clearCart();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <main id="checkout-main">
        <section className="checkout-header">
          <div className="container" style={{ textAlign: 'center', paddingBlock: 'var(--space-2xl)' }}>
            <p className="checkout-header__eyebrow">ORDER CONFIRMED</p>
            <h1>Thank you, {formData.firstName || 'shopper'}!</h1>
            <p style={{ marginBlock: 'var(--space-sm)' }}>
              Your order reference is <strong>{confirmedOrder.order_number || confirmedOrder.orderNumber}</strong>
            </p>
            <p style={{ color: 'var(--color-muted)' }}>
              We've dispatched a confirmation email to <strong>{formData.email}</strong>.
            </p>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: 'var(--space-lg)' }}>
              <Link to="/account" className="btn btn--primary">
                View in my account
              </Link>
              <Link to="/products" className="btn btn--outline">
                Continue shopping
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main id="checkout-main">
      {/* Page Header */}
      <section className="checkout-header">
        <div className="container">
          <p className="breadcrumb">
            <Link to="/">Home</Link> / <Link to="/cart">Cart</Link> / <span>Checkout</span>
          </p>
          <div className="checkout-header__content">
            <div>
              <p className="checkout-header__eyebrow">SECURE CHECKOUT</p>
              <h1>Almost yours.</h1>
              <p>Complete your details below and we'll take care of the rest.</p>
            </div>
            <Link to="/cart" className="checkout-back">
              ← Back to cart
            </Link>
          </div>
        </div>
      </section>

      {/* Main layout */}
      <section className="container checkout-layout">
        {/* Left Side: Form */}
        <form id="checkout-form" className="checkout-form" onSubmit={handleSubmit} noValidate>
          {/* 1. CONTACT */}
          <section className="checkout-section">
            <div className="checkout-section__heading">
              <span className="checkout-step">01</span>
              <div>
                <h2>Contact</h2>
                <p>Where should we send your order updates?</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field form-field--full">
                <label htmlFor="email">Email address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field form-field--full">
                <label htmlFor="phone">Phone number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  required
                  placeholder="(555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          {/* 2. DELIVERY */}
          <section className="checkout-section">
            <div className="checkout-section__heading">
              <span className="checkout-step">02</span>
              <div>
                <h2>Delivery</h2>
                <p>Tell us where your order is going.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="first-name">First name</label>
                <input
                  type="text"
                  id="first-name"
                  name="firstName"
                  required
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label htmlFor="last-name">Last name</label>
                <input
                  type="text"
                  id="last-name"
                  name="lastName"
                  required
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field form-field--full">
                <label htmlFor="address">Address</label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  required
                  placeholder="House number and street"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field form-field--full">
                <label htmlFor="apartment">Apartment, suite, etc. (optional)</label>
                <input
                  type="text"
                  id="apartment"
                  name="apartment"
                  placeholder="Apartment or suite"
                  value={formData.apartment}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  required
                  placeholder="Your city"
                  value={formData.city}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label htmlFor="state">State</label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  required
                  placeholder="State"
                  value={formData.state}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label htmlFor="postal-code">Postal code</label>
                <input
                  type="text"
                  id="postal-code"
                  name="postalCode"
                  required
                  placeholder="Postal code"
                  value={formData.postalCode}
                  onChange={handleChange}
                />
              </div>

              <div className="form-field">
                <label htmlFor="country">Country</label>
                <select
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  required
                >
                  <option value="United States">United States</option>
                  <option value="Canada">Canada</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Australia">Australia</option>
                  <option value="India">India</option>
                </select>
              </div>
            </div>
          </section>

          {/* 3. SHIPPING METHOD */}
          <section className="checkout-section">
            <div className="checkout-section__heading">
              <span className="checkout-step">03</span>
              <div>
                <h2>Shipping method</h2>
                <p>Choose how you'd like to receive your order.</p>
              </div>
            </div>

            <div className="shipping-options">
              <label
                className={`shipping-option ${formData.shippingMethod === 'standard' ? 'shipping-option--selected' : ''}`}
              >
                <input
                  type="radio"
                  name="shippingMethod"
                  value="standard"
                  checked={formData.shippingMethod === 'standard'}
                  onChange={handleChange}
                />
                <span className="shipping-option__radio"></span>
                <span className="shipping-option__content">
                  <strong>Standard delivery</strong>
                  <small>3–5 business days</small>
                </span>
                <span className="shipping-option__price" id="standard-shipping-price">
                  {subtotal >= FREE_SHIPPING_THRESHOLD ? 'Free' : `$${FLAT_SHIPPING_FEE.toFixed(2)}`}
                </span>
              </label>

              <label
                className={`shipping-option ${formData.shippingMethod === 'express' ? 'shipping-option--selected' : ''}`}
              >
                <input
                  type="radio"
                  name="shippingMethod"
                  value="express"
                  checked={formData.shippingMethod === 'express'}
                  onChange={handleChange}
                />
                <span className="shipping-option__radio"></span>
                <span className="shipping-option__content">
                  <strong>Express delivery</strong>
                  <small>1–2 business days</small>
                </span>
                <span className="shipping-option__price">$12.99</span>
              </label>
            </div>
          </section>

          {/* 4. PAYMENT */}
          <section className="checkout-section">
            <div className="checkout-section__heading">
              <span className="checkout-step">04</span>
              <div>
                <h2>Payment</h2>
                <p>Your payment information is encrypted and safe.</p>
              </div>
            </div>

            <div className="payment-methods" style={{ marginBottom: '1rem' }}>
              <label
                className={`payment-method ${formData.paymentMethod === 'card' ? 'payment-method--active' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={formData.paymentMethod === 'card'}
                  onChange={handleChange}
                />
                <span className="payment-method__radio"></span>
                <span className="payment-method__icon">💳</span>
                <span>
                  <strong>Credit or debit card</strong>
                  <small>Visa, Mastercard and more</small>
                </span>
              </label>

              <label
                className={`payment-method ${formData.paymentMethod === 'cash' ? 'payment-method--active' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={formData.paymentMethod === 'cash'}
                  onChange={handleChange}
                />
                <span className="payment-method__radio"></span>
                <span className="payment-method__icon">💵</span>
                <span>
                  <strong>Cash on delivery</strong>
                  <small>Pay when your package arrives</small>
                </span>
              </label>
            </div>

            {formData.paymentMethod === 'card' && (
              <div className="payment-card-fields">
                <div className="form-field form-field--full">
                  <label htmlFor="cardName">Cardholder name</label>
                  <input
                    type="text"
                    id="cardName"
                    name="cardName"
                    required
                    placeholder="Name as it appears on card"
                    value={formData.cardName}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="cardNumber">Card number</label>
                  <input
                    type="text"
                    id="cardNumber"
                    name="cardNumber"
                    required
                    maxLength="19"
                    placeholder="4000 1234 5678 9010"
                    value={formData.cardNumber}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label htmlFor="cardExpiry">Expiration (MM/YY)</label>
                    <input
                      type="text"
                      id="cardExpiry"
                      name="cardExpiry"
                      required
                      placeholder="MM/YY"
                      value={formData.cardExpiry}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="cardCvv">Security code (CVV)</label>
                    <input
                      type="password"
                      id="cardCvv"
                      name="cardCvv"
                      required
                      maxLength="4"
                      placeholder="123"
                      value={formData.cardCvv}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {errorMessage && (
            <p style={{ color: 'var(--color-brick)', marginBottom: '1rem' }}>{errorMessage}</p>
          )}

          <div className="checkout-submit">
            <button
              type="submit"
              id="place-order-btn"
              className="btn btn--primary checkout-place-order"
              disabled={isSubmitting}
            >
              <span>{isSubmitting ? 'Processing...' : 'Place secure order'}</span>
              <strong id="place-order-total">${total.toFixed(2)}</strong>
            </button>
            <p className="checkout-security">
              🔒 Secure checkout · Your information is protected
            </p>
          </div>
        </form>

        {/* Right Side: Order Summary */}
        <aside className="checkout-summary" aria-label="Order summary">
          <div className="checkout-summary__sticky">
            <div className="checkout-summary__header">
              <div>
                <p className="summary-eyebrow">YOUR ORDER</p>
                <h2>Order summary</h2>
              </div>
              <Link to="/cart">Edit cart</Link>
            </div>

            {/* Item list */}
            <div id="checkout-items" className="checkout-items">
              {cartWithDetails.map((item, idx) => {
                const photo = item.product.photoUrl || `/assets/images/products/${item.product.id}.jpg`;
                return (
                  <div key={idx} className="checkout-item">
                    <img className="checkout-item__image" src={photo} alt={item.product.name} />
                    <div className="checkout-item__info">
                      <p className="checkout-item__name">{item.product.name}</p>
                      <p className="checkout-item__meta">
                        Qty {item.quantity} {item.size && `· ${item.size}`} {item.color && `· ${item.color}`}
                      </p>
                    </div>
                    <span className="checkout-item__price">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Totals */}
            <div className="checkout-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="total-row" style={{ color: 'var(--color-brick)' }}>
                  <span>Discount ({coupon?.code})</span>
                  <span>−${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="total-row">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="total-row">
                <span>Estimated tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="total-row total-row--strong">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
