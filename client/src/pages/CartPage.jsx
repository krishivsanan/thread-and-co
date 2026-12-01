import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart, FREE_SHIPPING_THRESHOLD } from '../context/CartContext';

export default function CartPage() {
  const {
    cartWithDetails,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotal,
    discountAmount,
    shippingFee,
    tax,
    total,
    coupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [couponMsg, setCouponMsg] = useState({ text: '', type: '' });

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponMsg({ text: '', type: '' });
    const res = applyCoupon(couponCode);
    if (!res.success) {
      setCouponMsg({ text: res.error, type: 'error' });
    } else {
      setCouponMsg({ text: `Coupon applied: ${couponCode.toUpperCase()}`, type: 'success' });
      setCouponCode('');
    }
  };

  if (cartWithDetails.length === 0) {
    return (
      <main id="cart-main">
        <div className="container cart-empty" style={{ textAlign: 'center', paddingBlock: 'var(--space-2xl)' }}>
          <h1>Your cart is empty</h1>
          <p style={{ marginBlock: 'var(--space-sm) var(--space-md)' }}>Looks like you haven't added anything yet.</p>
          <Link to="/products" className="btn btn--primary">
            Start shopping
          </Link>
        </div>
      </main>
    );
  }

  const shippingDiff = FREE_SHIPPING_THRESHOLD - subtotal;

  return (
    <main id="cart-main">
      <div className="container page-header">
        <p className="breadcrumb">
          <Link to="/">Home</Link> / <span>Cart</span>
        </p>
        <h1>Your Cart</h1>
      </div>

      <div className="container cart-layout">
        {/* Cart items list */}
        <div className="cart-items" id="cart-items">
          {cartWithDetails.map((item, idx) => {
            const photo = item.product.photoUrl || `/assets/images/products/${item.product.id}.jpg`;
            const variantParts = [item.color, item.size].filter(Boolean);
            const lineTotal = (item.product.price * item.quantity).toFixed(2);

            return (
              <div
                key={`${item.productId}-${item.size}-${item.color}-${idx}`}
                className="cart-item"
              >
                <Link to={`/products/${item.product.id}`} className="cart-item__photo">
                  <img src={photo} alt={item.product.name} />
                </Link>

                <div>
                  <p className="cart-item__brand">{item.product.brand}</p>
                  <Link to={`/products/${item.product.id}`} className="cart-item__name">
                    {item.product.name}
                  </Link>
                  {variantParts.length > 0 && (
                    <p className="cart-item__variant">{variantParts.join(' · ')}</p>
                  )}

                  <div className="cart-item__controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        className="cart-qty-minus"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity - 1)}
                      >
                        &minus;
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        min="1"
                        readOnly
                      />
                      <button
                        type="button"
                        className="cart-qty-plus"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="cart-item__remove"
                      onClick={() => removeFromCart(item.productId, item.size, item.color)}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="cart-item__price-col">
                  <p className="cart-item__line-total">${lineTotal}</p>
                  <p className="cart-item__unit-price">${item.product.price} each</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order summary */}
        <aside className="order-summary" aria-label="Order summary">
          <h2>Order Summary</h2>

          <div id="order-summary-body">
            <div className="order-summary__row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <div className="order-summary__row">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}</span>
            </div>

            {shippingDiff > 0 && (
              <p className="order-summary__shipping-note">
                Add ${shippingDiff.toFixed(2)} more for free shipping
              </p>
            )}

            <div className="order-summary__row">
              <span>Estimated tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>

            {coupon && (
              <div className="order-summary__row order-summary__row--discount">
                <span>Discount ({coupon.code})</span>
                <span>&minus;${discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div className="order-summary__row order-summary__row--total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <form id="coupon-form" className="coupon-form" onSubmit={handleApplyCoupon}>
            <label htmlFor="coupon-input" className="visually-hidden">
              Coupon code
            </label>
            <input
              type="text"
              id="coupon-input"
              placeholder="Coupon code"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
            />
            <button type="submit" className="btn btn--outline btn--sm">
              Apply
            </button>
          </form>

          {coupon && (
            <button
              type="button"
              className="btn-link"
              onClick={removeCoupon}
              style={{ fontSize: '0.8rem', color: 'var(--color-brick)', marginTop: '0.4rem', cursor: 'pointer' }}
            >
              Remove applied coupon
            </button>
          )}

          {couponMsg.text && (
            <p
              className="coupon-msg"
              id="coupon-msg"
              style={{ color: couponMsg.type === 'error' ? 'var(--color-brick)' : 'green' }}
            >
              {couponMsg.text}
            </p>
          )}

          <Link to="/checkout" className="btn btn--primary" style={{ display: 'block', textAlign: 'center' }}>
            Proceed to Checkout
          </Link>

          <button
            type="button"
            id="clear-cart"
            className="cart-clear"
            onClick={clearCart}
          >
            Clear cart
          </button>
        </aside>
      </div>
    </main>
  );
}
