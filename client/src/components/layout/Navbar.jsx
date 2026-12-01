import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const { cartCount, wishlistCount } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('is-open');
    } else {
      document.body.classList.remove('is-open');
    }
    return () => {
      document.body.classList.remove('is-open');
    };
  }, [isMobileMenuOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  const navCategories = [
    { label: 'Men', path: '/products?category=men' },
    { label: 'Women', path: '/products?category=women' },
    { label: 'Shoes', path: '/products?category=shoes' },
    { label: 'Accessories', path: '/products?category=accessories' },
  ];

  return (
    <header className="navbar">
      <p className="navbar__announcement">
        Free shipping on orders over $50 &nbsp;•&nbsp; New drops every Friday
      </p>

      <div className="container navbar__row">
        <Link to="/" className="navbar__logo" onClick={() => setIsMobileMenuOpen(false)}>
          Thread<span>&</span>Co.
        </Link>

        <nav aria-label="Main">
          <ul className="navbar__links">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) => (isActive ? 'is-active' : '')}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
              </NavLink>
            </li>
            {navCategories.map((cat) => (
              <li key={cat.label}>
                <Link
                  to={cat.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {cat.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <form className="navbar__search" role="search" onSubmit={handleSearchSubmit}>
          <label htmlFor="navbar-search-input" className="visually-hidden">
            Search products
          </label>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            id="navbar-search-input"
            name="q"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
          />
        </form>

        <div className="navbar__actions">
          <Link to="/wishlist" className="navbar__icon-btn" aria-label="Wishlist">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 21s-6.7-4.35-9.3-8.1C1 10.1 1.6 6.6 4.6 5.1c2.4-1.2 5 0 7.4 3 2.4-3 5-4.2 7.4-3 3 1.5 3.6 5 1.9 7.8C18.7 16.65 12 21 12 21z" />
            </svg>
            {wishlistCount > 0 && (
              <span className="navbar__icon-badge navbar__wishlist-badge">{wishlistCount}</span>
            )}
          </Link>

          <Link
            to={user ? '/account' : '/login'}
            className="navbar__icon-btn"
            aria-label={user ? 'My Account' : 'Login or Sign Up'}
            title={user ? `Signed in as ${user.name}` : 'Login / Sign Up'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6" />
            </svg>
          </Link>

          <Link to="/cart" className="navbar__icon-btn" aria-label="Cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6" />
            </svg>
            {cartCount > 0 && (
              <span className="navbar__icon-badge navbar__cart-badge">{cartCount}</span>
            )}
          </Link>
        </div>

        <button
          className="navbar__toggle"
          aria-label="Open menu"
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  );
}
