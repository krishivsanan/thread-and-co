import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function WishlistPage() {
  const { wishlistWithDetails, removeFromWishlist, moveWishlistItemToCart } = useCart();

  if (wishlistWithDetails.length === 0) {
    return (
      <main id="wishlist-main">
        <div className="container wishlist-empty">
          <h1>Your wishlist is empty</h1>
          <p>Tap the heart on any product to save it here for later.</p>
          <Link to="/products" className="btn btn--primary">
            Browse products
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main id="wishlist-main">
      <div className="container page-header">
        <p className="breadcrumb">
          <Link to="/">Home</Link> / <span>Wishlist</span>
        </p>
        <h1>Your Wishlist</h1>
      </div>

      <div className="container">
        <div className="product-grid" id="wishlist-grid">
          {wishlistWithDetails.map((product) => {
            const photo = product.photoUrl || `/assets/images/products/${product.id}.jpg`;
            const priceHTML = product.originalPrice ? (
              <>
                <del>${product.originalPrice}</del>${product.price}
              </>
            ) : (
              `$${product.price}`
            );

            return (
              <article key={product.id} className="product-card" data-product-id={product.id}>
                <Link to={`/products/${product.id}`} className="product-card__photo">
                  <img src={photo} alt={product.name} loading="lazy" />
                </Link>
                <div className="product-card__body">
                  <p className="product-card__brand">{product.brand}</p>
                  <h3 className="product-card__name">
                    <Link to={`/products/${product.id}`}>{product.name}</Link>
                  </h3>
                  <div className="product-card__meta">
                    <span className="product-card__price">{priceHTML}</span>
                  </div>
                  <div className="wishlist-card__actions">
                    <button
                      type="button"
                      className="btn btn--primary btn--sm wishlist-move-btn"
                      onClick={() => moveWishlistItemToCart(product.id)}
                      disabled={product.stock === 0}
                    >
                      {product.stock === 0 ? 'Out of stock' : 'Move to cart'}
                    </button>
                    <button
                      type="button"
                      className="wishlist-remove-btn"
                      onClick={() => removeFromWishlist(product.id)}
                      aria-label="Remove from wishlist"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
