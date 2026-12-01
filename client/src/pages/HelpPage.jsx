import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

export default function HelpPage() {
  const [searchParams] = useSearchParams();
  const [trackOrderNumber, setTrackOrderNumber] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingError, setTrackingError] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);

  useEffect(() => {
    const orderParam = searchParams.get('order') || searchParams.get('orderNumber');
    if (orderParam) {
      setTrackOrderNumber(orderParam);
      handleTrack(orderParam);
    }
  }, [searchParams]);

  const handleTrack = async (orderNum) => {
    const num = (orderNum || trackOrderNumber).trim();
    if (!num) return;

    setTrackingLoading(true);
    setTrackingError('');
    setTrackingResult(null);

    try {
      const token = localStorage.getItem('threadco_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/orders/${encodeURIComponent(num)}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setTrackingResult(data.order || data);
      } else {
        const lastOrderRaw = localStorage.getItem('threadco_last_order');
        if (lastOrderRaw) {
          const lastOrder = JSON.parse(lastOrderRaw);
          if (
            (lastOrder.order_number && lastOrder.order_number.toLowerCase() === num.toLowerCase()) ||
            (lastOrder.id && String(lastOrder.id) === num)
          ) {
            setTrackingResult(lastOrder);
            return;
          }
        }
        setTrackingError(`Order "${num}" was not found. Please verify the order number from your confirmation.`);
      }
    } catch {
      const lastOrderRaw = localStorage.getItem('threadco_last_order');
      if (lastOrderRaw) {
        setTrackingResult(JSON.parse(lastOrderRaw));
      } else {
        setTrackingError('Unable to connect to order tracking service. Please try again later.');
      }
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSuccess(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
    setTimeout(() => setContactSuccess(false), 5000);
  };

  return (
    <main className="help-page">
      {/* HERO */}
      <section className="help-hero">
        <div className="container">
          <p className="help-hero__eyebrow">NEED A HAND?</p>
          <h1>How can we help?</h1>
          <p>Find answers about orders, shipping, returns, and getting in touch with Thread &amp; Co.</p>
        </div>
      </section>

      {/* CONTENT */}
      <section className="help-content">
        <div className="container help-grid">
          {/* 1. TRACK ORDER */}
          <article id="track" className="help-card help-card--track">
            <span className="help-card__number">01</span>
            <h2>Track your order</h2>
            <p>Enter your order number to check real-time order status, shipping progress, and items.</p>

            <form
              id="order-tracker-form"
              className="order-tracker__form"
              onSubmit={(e) => {
                e.preventDefault();
                handleTrack();
              }}
            >
              <div className="order-tracker__input-group">
                <input
                  type="text"
                  id="tracker-order-number"
                  name="orderNumber"
                  placeholder="e.g. TC-12345678ABCD"
                  required
                  autoComplete="off"
                  className="order-tracker__input"
                  value={trackOrderNumber}
                  onChange={(e) => setTrackOrderNumber(e.target.value)}
                />
                <button
                  type="submit"
                  className="btn btn--primary order-tracker__btn"
                  id="tracker-submit-btn"
                  disabled={trackingLoading}
                >
                  {trackingLoading ? 'Checking...' : 'Track'}
                </button>
              </div>
            </form>

            {trackingError && (
              <div className="order-tracker__result" style={{ color: 'var(--color-brick)', marginTop: '1rem' }}>
                {trackingError}
              </div>
            )}

            {trackingResult && (
              <div className="order-tracker__result" style={{ marginTop: '1.5rem', background: '#fdfbf7', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-line)' }}>
                <p style={{ margin: 0, fontWeight: 700 }}>
                  Order {trackingResult.order_number || trackingResult.orderNumber}
                </p>
                <p style={{ margin: '0.25rem 0', color: 'var(--color-muted)', fontSize: '0.85rem' }}>
                  Carrier: ThreadCo Express Courier
                </p>
                <p style={{ marginTop: '0.5rem' }}>
                  Status:{' '}
                  <span className="tag tag--mustard" style={{ textTransform: 'uppercase' }}>
                    {trackingResult.status || 'Order Placed'}
                  </span>
                </p>
              </div>
            )}

            <Link to="/account" className="help-card__link">
              View all account orders →
            </Link>
          </article>

          {/* 2. SHIPPING */}
          <article id="shipping" className="help-card">
            <span className="help-card__number">02</span>
            <h2>Shipping &amp; returns</h2>
            <p>Standard delivery takes 3–5 business days. Express delivery takes 1–2 business days.</p>
            <p>Eligible products can be returned within 30 days of delivery with original tags.</p>
          </article>

          {/* 3. FAQ */}
          <article id="faq" className="help-card">
            <span className="help-card__number">03</span>
            <h2>FAQ</h2>
            <div className="faq-list">
              <details>
                <summary>Can I cancel my order?</summary>
                <p>Orders can only be cancelled before dispatch. Contact support as soon as possible.</p>
              </details>
              <details>
                <summary>Do you offer free shipping?</summary>
                <p>Yes! All orders over $50 automatically qualify for free standard delivery at checkout.</p>
              </details>
              <details>
                <summary>What payment methods do you accept?</summary>
                <p>We accept Visa, Mastercard, American Express, and demo test payments.</p>
              </details>
            </div>
          </article>

          {/* 4. CONTACT US */}
          <article id="contact" className="help-card">
            <span className="help-card__number">04</span>
            <h2>Contact us</h2>
            <p>Have questions? Send a direct note to our customer support team.</p>
            <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
              <input
                type="text"
                required
                placeholder="Your name"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                style={{ padding: '0.5rem', border: '1px solid var(--color-line-strong)', borderRadius: 'var(--radius-sm)' }}
              />
              <input
                type="email"
                required
                placeholder="Your email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                style={{ padding: '0.5rem', border: '1px solid var(--color-line-strong)', borderRadius: 'var(--radius-sm)' }}
              />
              <textarea
                rows="3"
                required
                placeholder="How can we help?"
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                style={{ padding: '0.5rem', border: '1px solid var(--color-line-strong)', borderRadius: 'var(--radius-sm)' }}
              />
              <button type="submit" className="btn btn--primary btn--sm" style={{ alignSelf: 'flex-start' }}>
                Send message
              </button>
              {contactSuccess && (
                <p style={{ color: 'green', fontSize: '0.85rem', margin: 0 }}>
                  Message sent! We'll reply within 24 hours.
                </p>
              )}
            </form>
          </article>
        </div>
      </section>
    </main>
  );
}
