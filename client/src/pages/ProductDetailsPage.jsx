import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/common/ProductCard';
import SizeAdvisor from '../components/common/SizeAdvisor';
import { COLOR_SWATCHES, CATEGORY_LABELS } from '../data/products';

const REVIEW_POOL = [
  { author: 'Priya S.', comment: 'Fits exactly as described and the material feels great. Would buy again.' },
  { author: 'Jordan M.', comment: 'Good quality for the price. Shipping was quick too.' },
  { author: 'Alex T.', comment: "Nice piece, though I'd size up if you're between sizes." },
  { author: 'Sam R.', comment: 'Better in person than in photos. Very happy with this purchase.' },
  { author: 'Casey L.', comment: 'Solid everyday item, holds up well after a few washes.' },
  { author: 'Morgan K.', comment: 'Comfortable and true to size. Matches the color shown online.' },
];

function getProductReviews(product) {
  if (!product) return [];
  if (Array.isArray(product.reviews)) return product.reviews;

  const start = Number(product.id || 0) % REVIEW_POOL.length;
  const picks = [
    REVIEW_POOL[start],
    REVIEW_POOL[(start + 1) % REVIEW_POOL.length],
    REVIEW_POOL[(start + 2) % REVIEW_POOL.length],
  ];
  const offsets = [0, -0.5, 0.5];

  return picks.map((review, i) => ({
    ...review,
    stars: Math.min(5, Math.max(1, Math.round((product.rating || 4.5) + offsets[i]))),
    date: ['Jul 2026', 'Jun 2026', 'May 2026'][i],
  }));
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { getProductById, products } = useProducts();
  const { cart, addToCart, updateQuantity, isInWishlist, toggleWishlist } = useCart();

  const product = getProductById(id);

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [activeTab, setActiveTab] = useState('description');
  const [validationMsg, setValidationMsg] = useState('');
  const tabsRef = useRef(null);

  useEffect(() => {
    if (product) {
      if (product.colors && product.colors.length > 0) {
        setSelectedColor(product.colors[0]);
      }
      if (product.sizes && product.sizes.length > 0) {
        setSelectedSize(product.sizes[0]);
      }
      setActiveTab('description');
      setValidationMsg('');
      window.scrollTo(0, 0);
    }
  }, [product]);

  const reviews = useMemo(() => getProductReviews(product), [product]);

  if (!product) {
    return (
      <main id="pd-main">
        <div className="container pd-not-found" style={{ textAlign: 'center', paddingBlock: 'var(--space-2xl)' }}>
          <h1>Product not found</h1>
          <p style={{ marginBlock: 'var(--space-sm)' }}>We couldn't find a product with that ID. It may have been removed.</p>
          <Link to="/products" className="btn btn--primary">
            Back to shop all
          </Link>
        </div>
      </main>
    );
  }

  const isWishlisted = isInWishlist(product.id);
  const photo = product.photoUrl || `/assets/images/products/${product.id}.jpg`;
  const categoryLabel = CATEGORY_LABELS[product.category] || product.category;

  const cartItem = cart.find(
    (item) =>
      item.productId === product.id &&
      item.size === selectedSize &&
      item.color === selectedColor
  );
  const inCartQty = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = () => {
    if (product.sizes && product.sizes.length > 1 && !selectedSize) {
      setValidationMsg('Please select a size first.');
      return;
    }
    setValidationMsg('');
    addToCart({
      productId: product.id,
      size: selectedSize,
      color: selectedColor,
      quantity: 1,
    });
  };

  const handleJumpToReviews = () => {
    setActiveTab('reviews');
    requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 6);

  const stock = product.stock || 0;

  return (
    <main id="pd-main">
      {/* Breadcrumb */}
      <div className="container">
        <p className="breadcrumb" id="pd-breadcrumb">
          <Link to="/">Home</Link> /{' '}
          <Link to={`/products?category=${product.category}`}>{categoryLabel}</Link> /{' '}
          <span>{product.name}</span>
        </p>
      </div>

      {/* Main layout */}
      <div className="container pd-layout">
        {/* GALLERY */}
        <div>
          <div className="pd-gallery__main" id="pd-gallery-main">
            <img src={photo} alt={product.name} id="pd-main-img" />
          </div>
          {/* Single thumbnail as per user requirement */}
          <div className="pd-gallery__thumbs" id="pd-gallery-thumbs">
            <button
              type="button"
              className="pd-gallery__thumb is-active"
              aria-label="View photo 1"
            >
              <img src={photo} alt={product.name} />
            </button>
          </div>
        </div>

        {/* INFO PANEL */}
        <div id="pd-info">
          <p className="pd-info__brand">{product.brand}</p>
          <h1 className="pd-info__title">{product.name}</h1>

          <p className="pd-info__rating">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="12 2 15 9 22 9.5 17 14.5 18.5 21.5 12 18 5.5 21.5 7 14.5 2 9.5 9 9" />
            </svg>
            {product.rating}
            <button
              type="button"
              id="pd-review-jump"
              onClick={handleJumpToReviews}
              style={{ cursor: 'pointer' }}
            >
              ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
            </button>
          </p>

          <p className="pd-info__price">
            {product.originalPrice && <del>${product.originalPrice}</del>}
            ${product.price}
          </p>

          {/* Color selector */}
          {product.colors && product.colors.length > 0 && (
            <div className="pd-info__section">
              <p className="pd-info__label">
                Color <span className="selected-value" id="pd-selected-color">{selectedColor}</span>
              </p>
              <div className="color-swatches" id="pd-color-swatches">
                {product.colors.map((color) => {
                  const hex = COLOR_SWATCHES[color] || '#ccc';
                  const isSelected = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      className={`color-swatch ${isSelected ? 'is-selected' : ''}`}
                      style={{ backgroundColor: hex }}
                      onClick={() => setSelectedColor(color)}
                      aria-label={color}
                      title={color}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Size selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="pd-info__section">
              <p className="pd-info__label">
                Size <span className="selected-value" id="pd-selected-size">{selectedSize || 'select a size'}</span>
              </p>
              <div className="size-chips" id="pd-size-chips">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      className={`size-chip ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationMsg('');
                      }}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stock messaging */}
          {stock === 0 ? (
            <p className="pd-stock pd-stock--out">Out of stock</p>
          ) : stock < 5 ? (
            <p className="pd-stock pd-stock--low">Only {stock} left - order soon</p>
          ) : (
            <p className="pd-stock pd-stock--in">In stock</p>
          )}

          {/* Actions */}
          <div className="pd-actions">
            {inCartQty > 0 ? (
              <div className="pd-qty-action" aria-label="In cart quantity">
                <button
                  type="button"
                  className="pd-qty-action__btn"
                  onClick={() => updateQuantity(product.id, selectedSize, selectedColor, inCartQty - 1)}
                  aria-label="Decrease cart quantity"
                >
                  −
                </button>
                <span className="pd-qty-action__value">{inCartQty}</span>
                <button
                  type="button"
                  className="pd-qty-action__btn"
                  onClick={() => updateQuantity(product.id, selectedSize, selectedColor, Math.min(stock || 99, inCartQty + 1))}
                  disabled={stock > 0 && inCartQty >= stock}
                  aria-label="Increase cart quantity"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn--primary"
                id="pd-add-to-cart"
                disabled={stock === 0}
                onClick={handleAddToCart}
              >
                {stock === 0 ? 'Out of stock' : 'Add to cart'}
              </button>
            )}

            <button
              type="button"
              className={`pd-wishlist-btn ${isWishlisted ? 'is-active' : ''}`}
              id="pd-wishlist-btn"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Add to wishlist"
              aria-pressed={isWishlisted}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 21s-6.7-4.35-9.3-8.1C1 10.1 1.6 6.6 4.6 5.1c2.4-1.2 5 0 7.4 3 2.4-3 5-4.2 7.4-3 3 1.5 3.6 5 1.9 7.8C18.7 16.65 12 21 12 21z" />
              </svg>
            </button>
          </div>

          {validationMsg && (
            <p className="pd-validation" id="pd-validation">
              {validationMsg}
            </p>
          )}
        </div>
      </div>

      {/* TABS */}
      <div className="container pd-tabs" id="pd-tabs" ref={tabsRef}>
        <div className="pd-tabs__nav" id="pd-tabs-nav">
          <button
            type="button"
            className={`pd-tabs__btn ${activeTab === 'description' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('description')}
          >
            Description
          </button>
          <button
            type="button"
            className={`pd-tabs__btn ${activeTab === 'specifications' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('specifications')}
          >
            Specifications
          </button>
          <button
            type="button"
            className={`pd-tabs__btn ${activeTab === 'reviews' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        <div className={`pd-tabs__panel ${activeTab === 'description' ? 'is-active' : ''}`} id="pd-tab-description">
          <p>{product.description}</p>
        </div>

        <div className={`pd-tabs__panel ${activeTab === 'specifications' ? 'is-active' : ''}`} id="pd-tab-specifications">
          <table className="spec-table">
            <tbody>
              <tr>
                <th style={{ textAlign: 'left', padding: '0.5rem 0', width: '160px', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Material</th>
                <td style={{ padding: '0.5rem 0' }}>100% Organic Combed Cotton / Wool</td>
              </tr>
              <tr>
                <th style={{ textAlign: 'left', padding: '0.5rem 0', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Care</th>
                <td style={{ padding: '0.5rem 0' }}>Machine wash cold with like colors. Tumble dry low or hang dry.</td>
              </tr>
              <tr>
                <th style={{ textAlign: 'left', padding: '0.5rem 0', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Fit</th>
                <td style={{ padding: '0.5rem 0' }}>Standard regular fit. Order your usual size or refer to our Size Advisor.</td>
              </tr>
              <tr>
                <th style={{ textAlign: 'left', padding: '0.5rem 0', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Origin</th>
                <td style={{ padding: '0.5rem 0' }}>Ethically crafted with sustainable partner mills.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className={`pd-tabs__panel ${activeTab === 'reviews' ? 'is-active' : ''}`} id="pd-tab-reviews">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <span style={{ fontSize: '2.5rem', fontFamily: 'var(--font-display)' }}>{product.rating}</span>
            <div>
              <p style={{ margin: 0, color: 'var(--color-mustard)' }}>★★★★★</p>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                Based on {reviews.length} customer {reviews.length === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>

          {reviews.map((review, idx) => (
            <div key={idx} className="review">
              <div className="review__head">
                <span className="review__author">{review.author} — Verified Buyer</span>
                <span className="review__date">{review.date}</span>
              </div>
              <div className="review__stars">
                {Array.from({ length: 5 }, (_, i) => (
                  <svg
                    key={i}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    data-filled={i < review.stars ? 'true' : 'false'}
                  >
                    <polygon points="12 2 15 9 22 9.5 17 14.5 18.5 21.5 12 18 5.5 21.5 7 14.5 2 9.5 9 9" />
                  </svg>
                ))}
              </div>
              <p>{review.comment}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="container pd-related" id="pd-related" aria-labelledby="pd-related-heading">
          <div className="section-heading">
            <h2 id="pd-related-heading">You may also like</h2>
          </div>
          <div className="scroller">
            <div className="scroller__track" id="pd-related-track">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Interactive Fit & Size Advisor Section */}
      <section className="container" style={{ margin: '0 auto var(--space-2xl)' }}>
        <SizeAdvisor
          product={product}
          onSelectSize={(size) => {
            setSelectedSize(size);
            setValidationMsg('');
          }}
          currentSelectedSize={selectedSize}
        />
      </section>
    </main>
  );
}
