import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductsContext';

export default function AIStylist() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Hi! I'm your Thread & Co. stylist. Tell me what you're dressing for, and I'll help you find a look.",
      products: [],
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const chatBottomRef = useRef(null);
  const inputRef = useRef(null);

  const { cart, addToCart, updateQuantity } = useCart();
  const { products } = useProducts();

  const prompts = [
    { label: 'Wedding', text: 'I have a wedding to attend, what should I wear?' },
    { label: 'Party', text: 'I need an outfit for an evening party.' },
    { label: 'Casual', text: 'I want a comfortable casual everyday outfit.' },
    { label: 'Help me choose', text: 'I need help choosing an outfit.' },
  ];

  // Sync body class for overlay, scrolling, and panel animations
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('ai-stylist-open');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 250);
    } else {
      document.body.classList.remove('ai-stylist-open');
    }
    return () => {
      document.body.classList.remove('ai-stylist-open');
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text.trim() || loading) return;

    setInputValue('');
    const userMsg = { sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        role: m.sender === 'ai' ? 'model' : 'user',
        content: m.text,
      }));
      const res = await fetch('/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: data.reply || data.message || "Here are pieces from our store that fit your style:",
            products: data.products || data.recommendedProducts || [],
          },
        ]);
      } else {
        throw new Error('Fallback needed');
      }
    } catch {
      // Fallback matching
      const lower = text.toLowerCase();
      let matched = [];
      let replyText = '';

      if (lower.includes('wedding') || lower.includes('formal')) {
        replyText = "For a wedding or formal event, a clean structured look with refined fabrics makes a sophisticated statement. Here are tailored pieces from our collection that pair effortlessly:";
        matched = products.filter((p) => p.category === 'men' || p.category === 'women').slice(0, 3);
      } else if (lower.includes('party') || lower.includes('night') || lower.includes('evening')) {
        replyText = "For evening parties and get-togethers, balanced textures and modern cuts let you stand out while feeling effortless:";
        matched = products.filter((p) => p.category === 'women' || p.category === 'men' || p.category === 'shoes').slice(1, 4);
      } else if (lower.includes('casual') || lower.includes('everyday')) {
        replyText = "Everyday comfort looks best with timeless, minimalist essentials that mix and match easily:";
        matched = products.filter((p) => p.price < 60 || p.category === 'accessories' || p.category === 'shoes').slice(0, 3);
      } else {
        replyText = "Here are curated pieces from our current collection that embody our signature minimalist aesthetic:";
        matched = products.slice(0, 3);
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: replyText,
          products: matched,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getFullProduct = (p) => products.find((item) => item.id === Number(p.id)) || p;

  const handleAddToCart = (p) => {
    const full = getFullProduct(p);
    const defaultColor = (full.colors && full.colors[0]) || null;
    const defaultSize = (full.sizes && full.sizes[0]) || null;
    addToCart({
      productId: Number(p.id),
      size: defaultSize,
      color: defaultColor,
      quantity: 1,
    });
  };

  return (
    <>
      {/* Floating trigger button */}
      <button
        type="button"
        className="ai-stylist-trigger"
        aria-label="Open AI Stylist"
        aria-expanded={isOpen}
        aria-controls="ai-stylist-panel"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="ai-stylist-trigger__icon" aria-hidden="true">✦</span>
        <span>AI Stylist</span>
      </button>

      {/* Dimmed backdrop overlay */}
      <div
        className="ai-stylist-overlay"
        aria-hidden={!isOpen}
        onClick={() => setIsOpen(false)}
      />

      {/* Slide-out panel */}
      <aside
        className="ai-stylist-panel"
        id="ai-stylist-panel"
        role="dialog"
        aria-label="AI Stylist"
        aria-hidden={!isOpen}
      >
        <header className="ai-stylist-header">
          <div className="ai-stylist-header__identity">
            <div className="ai-stylist-header__icon" aria-hidden="true">
              ✦
            </div>
            <div className="ai-stylist-header__text">
              <span className="ai-stylist-header__label">Thread &amp; Co.</span>
              <span className="ai-stylist-header__name">AI Stylist</span>
            </div>
          </div>
          <button
            type="button"
            className="ai-stylist-close"
            aria-label="Close AI Stylist"
            onClick={() => setIsOpen(false)}
          >
            ×
          </button>
        </header>

        <div className="ai-stylist-chat" id="ai-stylist-chat" aria-live="polite">
          {messages.map((m, idx) => (
            <React.Fragment key={idx}>
              <div className={`ai-stylist-message ai-stylist-message--${m.sender}`}>
                <div className="ai-stylist-message__bubble">{m.text}</div>
              </div>

              {m.products && m.products.length > 0 && (
                <div className="ai-stylist-cards">
                  {m.products.map((p) => {
                    const full = getFullProduct(p);
                    const defaultSize = (full.sizes && full.sizes[0]) || null;
                    const defaultColor = (full.colors && full.colors[0]) || null;
                    const cartItem =
                      cart.find(
                        (item) =>
                          item.productId === Number(p.id) &&
                          item.size === defaultSize &&
                          item.color === defaultColor
                      ) || cart.find((item) => item.productId === Number(p.id));
                    const inCartQty = cartItem ? cartItem.quantity : 0;

                    const rawPhoto = p.photoUrl || p.photo_url || `/assets/images/products/${p.id}.jpg`;
                    const photo = rawPhoto.startsWith('assets/') ? `/${rawPhoto}` : rawPhoto;
                    const price = Number(p.price || 0).toFixed(2);
                    const category = (p.category || '').toUpperCase();

                    return (
                      <div key={p.id} className="ai-stylist-card">
                        <div className="ai-stylist-card__media">
                          <img
                            src={photo}
                            alt={p.name}
                            className="ai-stylist-card__img"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = '/assets/images/products/201.jpg';
                            }}
                          />
                          {category && (
                            <span className="ai-stylist-card__tag">{category}</span>
                          )}
                        </div>
                        <div className="ai-stylist-card__content">
                          <h4 className="ai-stylist-card__name">{p.name}</h4>
                          <span className="ai-stylist-card__price">${price}</span>
                          <div className="ai-stylist-card__actions">
                            <Link
                              to={`/products/${p.id}`}
                              className="ai-stylist-card__btn ai-stylist-card__btn--view"
                              onClick={() => setIsOpen(false)}
                            >
                              View
                            </Link>
                            {inCartQty > 0 ? (
                              <div className="ai-stylist-card__qty" aria-label={`Cart quantity for ${p.name}`}>
                                <button
                                  type="button"
                                  className="ai-stylist-card__qty-btn"
                                  onClick={() =>
                                    updateQuantity(Number(p.id), cartItem.size, cartItem.color, cartItem.quantity - 1)
                                  }
                                  aria-label="Decrease quantity"
                                >
                                  −
                                </button>
                                <span className="ai-stylist-card__qty-val">{inCartQty}</span>
                                <button
                                  type="button"
                                  className="ai-stylist-card__qty-btn"
                                  onClick={() =>
                                    updateQuantity(Number(p.id), cartItem.size, cartItem.color, cartItem.quantity + 1)
                                  }
                                  aria-label="Increase quantity"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="ai-stylist-card__btn ai-stylist-card__btn--cart"
                                onClick={() => handleAddToCart(p)}
                              >
                                + Add to Cart
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </React.Fragment>
          ))}

          {loading && (
            <div className="ai-stylist-message ai-stylist-message--ai ai-stylist-message--loading">
              <div className="ai-stylist-typing" aria-label="Stylist is thinking">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}

          <div className="ai-stylist-prompts">
            {prompts.map((p) => (
              <button
                key={p.label}
                type="button"
                className="ai-stylist-prompt"
                onClick={() => handleSend(p.text)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="ai-stylist-status">
            <span className="ai-stylist-status__dot" aria-hidden="true"></span>
            <span>Ready to style</span>
          </div>

          <div ref={chatBottomRef} />
        </div>

        <div className="ai-stylist-input-area">
          <form
            className="ai-stylist-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <label htmlFor="ai-stylist-input" className="visually-hidden">
              Tell the AI Stylist what you need
            </label>
            <input
              type="text"
              id="ai-stylist-input"
              ref={inputRef}
              className="ai-stylist-input"
              placeholder="Tell me what you're dressing for..."
              autoComplete="off"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button
              type="submit"
              className="ai-stylist-send"
              aria-label="Send message"
              disabled={!inputValue.trim() || loading}
            >
              →
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
