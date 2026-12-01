import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

export default function ProductCard({ product }) {
  const { cart, isInWishlist, toggleWishlist, addToCart, updateQuantity } = useCart();

  const isWishlisted = isInWishlist(product.id);
  const defaultSize = product.sizes?.[0] || null;
  const defaultColor = product.colors?.[0] || null;

  const cartItem =
    cart.find(
      (item) =>
        item.productId === product.id &&
        item.size === defaultSize &&
        item.color === defaultColor
    ) || cart.find((item) => item.productId === product.id);

  const inCartQty = cartItem ? cartItem.quantity : 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) return;
    addToCart({
      productId: product.id,
      size: defaultSize,
      color: defaultColor,
      quantity: 1,
    });
  };

  const handleDecrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartItem) return;
    updateQuantity(product.id, cartItem.size, cartItem.color, cartItem.quantity - 1);
  };

  const handleIncrement = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartItem) return;
    const maxStock = product.stock || 99;
    if (cartItem.quantity >= maxStock) return;
    updateQuantity(product.id, cartItem.size, cartItem.color, cartItem.quantity + 1);
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const badge = product.isNew ? (
    <span className="tag tag--mustard">New</span>
  ) : product.originalPrice ? (
    <span className="tag tag--brick">
      -{Math.round(100 - (product.price / product.originalPrice) * 100)}%
    </span>
  ) : null;

  const photo = product.photoUrl || `/assets/images/products/${product.id}.jpg`;

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card__photo">
        <img src={photo} alt={product.name} loading="lazy" />
        {badge && <div className="product-card__tags">{badge}</div>}
      </Link>

      <button
        type="button"
        className={`product-card__wishlist ${isWishlisted ? 'is-active' : ''}`}
        onClick={handleWishlistToggle}
        aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={isWishlisted}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill={isWishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M12 21s-6.7-4.35-9.3-8.1C1 10.1 1.6 6.6 4.6 5.1c2.4-1.2 5 0 7.4 3 2.4-3 5-4.2 7.4-3 3 1.5 3.6 5 1.9 7.8C18.7 16.65 12 21 12 21z" />
        </svg>
      </button>

      <div className="product-card__body">
        <p className="product-card__brand">{product.brand}</p>
        <h3 className="product-card__name">
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        <div className="product-card__meta">
          <span className="product-card__price">
            {product.originalPrice && <del>${product.originalPrice}</del>}
            ${product.price}
          </span>
          <span className="product-card__rating">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="12 2 15 9 22 9.5 17 14.5 18.5 21.5 12 18 5.5 21.5 7 14.5 2 9.5 9 9" />
            </svg>
            {product.rating}
          </span>
        </div>

        {inCartQty > 0 ? (
          <div className="product-card__qty-control" aria-label={`Cart quantity for ${product.name}`}>
            <button
              type="button"
              className="product-card__qty-btn"
              onClick={handleDecrement}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="product-card__qty-value">{inCartQty}</span>
            <button
              type="button"
              className="product-card__qty-btn"
              onClick={handleIncrement}
              disabled={product.stock > 0 && inCartQty >= product.stock}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--outline btn--sm product-card__add"
            onClick={handleQuickAdd}
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Out of stock' : 'Add to cart'}
          </button>
        )}
      </div>
    </article>
  );
}
