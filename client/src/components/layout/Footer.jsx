import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterMsg('Thanks for subscribing! Use WELCOME10 for 10% off.');
      setNewsletterEmail('');
      setTimeout(() => setNewsletterMsg(''), 5000);
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          {/* BRAND */}
          <div className="footer__brand">
            <Link to="/" className="navbar__logo">
              Thread<span>&</span>Co.
            </Link>
            <p>Considered clothing for the way you actually live, work and move.</p>
          </div>

          {/* SHOP */}
          <nav>
            <h3 className="footer__heading">Shop</h3>
            <ul className="footer__links">
              <li>
                <Link to="/products?category=men">Men</Link>
              </li>
              <li>
                <Link to="/products?category=women">Women</Link>
              </li>
              <li>
                <Link to="/products?category=shoes">Shoes</Link>
              </li>
              <li>
                <Link to="/products?category=accessories">Accessories</Link>
              </li>
            </ul>
          </nav>

          {/* HELP */}
          <nav>
            <h3 className="footer__heading">Help</h3>
            <ul className="footer__links">
              <li>
                <Link to="/help#track">Track order</Link>
              </li>
              <li>
                <Link to="/help#shipping">Shipping &amp; returns</Link>
              </li>
              <li>
                <Link to="/help#faq">FAQ</Link>
              </li>
              <li>
                <Link to="/help#contact">Contact us</Link>
              </li>
            </ul>
          </nav>

          {/* NEWSLETTER */}
          <div>
            <h3 className="footer__heading">Stay in the loop</h3>
            <p className="footer-text">Sign up for 10% off your first order.</p>
            <form className="footer__newsletter-form" onSubmit={handleNewsletterSubmit}>
              <label htmlFor="newsletter-email" className="visually-hidden">
                Email address
              </label>
              <input
                type="email"
                id="newsletter-email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
              <button type="submit">Join</button>
            </form>
            {newsletterMsg && (
              <p className="footer__newsletter-msg" aria-live="polite" style={{ marginTop: '0.5rem', color: 'var(--color-brick)' }}>
                {newsletterMsg}
              </p>
            )}
          </div>
        </div>

        {/* BOTTOM */}
        <div className="footer__bottom">
          <p>© 2026 Thread &amp; Co.</p>
          <div className="footer__socials">
            <a href="https://instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              IG
            </a>
            <a href="https://pinterest.com/" target="_blank" rel="noopener noreferrer" aria-label="Pinterest">
              PIN
            </a>
            <a href="https://tiktok.com/" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
              TT
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
