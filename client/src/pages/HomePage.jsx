import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import ProductCard from '../components/common/ProductCard';

export default function HomePage() {
  const { products } = useProducts();
  const scrollerRef = useRef(null);

  // Countdown timer for end of season sale banner
  const [timeLeft, setTimeLeft] = useState({ hours: 47, minutes: 59, seconds: 59 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 48, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleScroll = (direction) => {
    if (scrollerRef.current) {
      const scrollAmount = direction === 'next' ? 300 : -300;
      scrollerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const featuredProducts = products.slice(0, 4);
  const newArrivals = products.filter((p) => p.isNew);

  const categories = [
    { key: 'men', name: 'Men', img: '/IMG/men.png' },
    { key: 'women', name: 'Women', img: '/IMG/women.png' },
    { key: 'shoes', name: 'Shoes', img: '/IMG/SHOES.png' },
    { key: 'accessories', name: 'Accessories', img: '/IMG/accessory.png' },
  ];

  return (
    <main>
      {/* 1. HERO SECTION */}
      <section className="container hero">
        <div className="hero__content">
          <p className="hero__eyebrow">
            <span className="tag tag--brick">SS26</span>
            <span className="eyebrow">New season collection</span>
          </p>

          <h1 className="hero__title">
            Dress for<br />
            the life <span className="line-accent">you're</span><br />
            living.
          </h1>

          <p className="hero__subtitle">
            Considered basics and standout pieces for men and women - built from fabrics
            that move with you, priced for actually wearing them.
          </p>

          <div className="hero__actions">
            <Link to="/products" className="btn btn--primary">
              Shop new arrivals
            </Link>
            <a href="#featured" className="link-underline">
              See what's trending →
            </a>
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <img
            className="hero__panel hero__panel--front"
            src="/IMG/campaign.png"
            alt="Thread & Co. fashion campaign"
          />
          <div className="hero__floating-tag">
            <strong>30%</strong>
            <span>Off first order</span>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      <section className="section container" aria-labelledby="categories-heading">
        <div className="section-heading">
          <h2 id="categories-heading">Shop by category</h2>
          <p className="eyebrow">4 departments</p>
        </div>

        <div className="categories__grid">
          {categories.map((cat) => (
            <Link
              key={cat.key}
              to={`/products?category=${cat.key}`}
              className="category-card"
            >
              <img src={cat.img} alt={cat.name} />
              <div className="category-card__label">
                <span>Shop</span>
                <strong>{cat.name}</strong>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section className="section section--alt" id="featured" aria-labelledby="featured-heading">
        <div className="container">
          <div className="section-heading">
            <h2 id="featured-heading">Featured products</h2>
            <Link to="/products" className="link-underline">
              View all →
            </Link>
          </div>

          <div className="product-grid" id="featured-grid">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. NEW ARRIVALS - horizontal scroller */}
      <section className="section container" aria-labelledby="new-arrivals-heading">
        <div className="section-heading">
          <h2 id="new-arrivals-heading">New arrivals</h2>
          <div className="scroller__nav">
            <button
              type="button"
              className="scroller__btn"
              onClick={() => handleScroll('prev')}
              aria-label="Scroll left"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              className="scroller__btn"
              onClick={() => handleScroll('next')}
              aria-label="Scroll right"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>

        <div className="scroller">
          <div className="scroller__track" id="new-arrivals-track" ref={scrollerRef}>
            {newArrivals.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. OFFER BANNER */}
      <section className="section container" aria-labelledby="offer-heading">
        <div className="offer-banner">
          <div>
            <p className="eyebrow" style={{ color: 'var(--color-ink)' }}>Limited time</p>
            <h2 id="offer-heading" className="offer-banner__title">
              End of season sale - up to 40% off
            </h2>
            <p className="offer-banner__subtitle">
              Applies automatically at checkout. Stack it with your welcome coupon for even
              more off your first order.
            </p>

            <div className="countdown" aria-label="Offer ends in">
              <div className="countdown__unit">
                <strong data-unit="hours">{String(timeLeft.hours).padStart(2, '0')}</strong>
                <span>Hours</span>
              </div>
              <div className="countdown__unit">
                <strong data-unit="minutes">{String(timeLeft.minutes).padStart(2, '0')}</strong>
                <span>Minutes</span>
              </div>
              <div className="countdown__unit">
                <strong data-unit="seconds">{String(timeLeft.seconds).padStart(2, '0')}</strong>
                <span>Seconds</span>
              </div>
            </div>

            <Link
              to="/products"
              className="btn btn--primary"
              style={{ marginTop: 'var(--space-md)', display: 'inline-block' }}
            >
              Shop the sale
            </Link>
          </div>

          <img
            className="offer-banner__visual"
            src="/IMG/sale.png"
            alt="End of season sale"
            loading="lazy"
          />
        </div>
      </section>

      {/* 6. PERKS STRIP */}
      <section className="section container">
        <div className="perks">
          <div className="perk">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="1" y="7" width="14" height="10" rx="1" />
              <path d="M15 10h3l3 3v4h-6z" />
              <circle cx="6" cy="19" r="1.6" />
              <circle cx="17" cy="19" r="1.6" />
            </svg>
            <div>
              <strong>Free shipping</strong>
              <p>On every order over $50</p>
            </div>
          </div>

          <div className="perk">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <polyline points="3 4 3 9 8 9" />
            </svg>
            <div>
              <strong>Easy 30-day returns</strong>
              <p>Free returns on unworn items</p>
            </div>
          </div>

          <div className="perk">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <line x1="2" y1="10" x2="22" y2="10" />
            </svg>
            <div>
              <strong>Secure payment</strong>
              <p>Your details are always protected</p>
            </div>
          </div>

          <div className="perk">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <div>
              <strong>24/7 support</strong>
              <p>We're here whenever you need us</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
