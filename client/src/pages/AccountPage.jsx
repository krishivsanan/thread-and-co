import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AccountPage() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'profile'
  const [expandedOrders, setExpandedOrders] = useState(new Set());

  // Profile editing state
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [savedAddress, setSavedAddress] = useState({
    address: '',
    apartment: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  });
  const [profileFeedback, setProfileFeedback] = useState({ text: '', type: '' });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    setProfileName(user.name || '');
    setProfilePhone(user.phone || '');

    try {
      const addr = JSON.parse(localStorage.getItem('threadco_saved_address'));
      if (addr) setSavedAddress(addr);
    } catch {
      // ignore
    }

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (user.email) headers['X-User-Email'] = user.email;

        const emailQuery = user.email ? `?email=${encodeURIComponent(user.email)}` : '';
        const res = await fetch(`/api/orders${emailQuery}`, { method: 'GET', headers });

        if (res.ok) {
          const data = await res.json();
          let serverOrders = Array.isArray(data.orders) ? data.orders : [];

          try {
            const lastOrderRaw = localStorage.getItem('threadco_last_order');
            if (lastOrderRaw) {
              const lastOrder = JSON.parse(lastOrderRaw);
              const exists = serverOrders.some(
                (o) =>
                  (o.order_number && o.order_number === lastOrder.order_number) ||
                  (o.id && o.id === lastOrder.id)
              );
              if (!exists) {
                serverOrders = [lastOrder, ...serverOrders];
              }
            }
          } catch {
            // ignore
          }

          setOrders(serverOrders);
        } else {
          throw new Error('Failed to load orders from server');
        }
      } catch {
        try {
          const lastOrderRaw = localStorage.getItem('threadco_last_order');
          if (lastOrderRaw) setOrders([JSON.parse(lastOrderRaw)]);
          else setOrders([]);
        } catch {
          setOrders([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, token, navigate]);

  if (!user) return null;

  const toggleOrderExpand = (orderId) => {
    setExpandedOrders((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    localStorage.setItem('threadco_saved_address', JSON.stringify(savedAddress));
    setProfileFeedback({ text: 'Profile and address updated successfully!', type: 'success' });
    setTimeout(() => setProfileFeedback({ text: '', type: '' }), 4000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitial = (name) => (name ? name.trim().charAt(0).toUpperCase() : 'U');

  return (
    <main className="account-page">
      {/* HEADER */}
      <section className="account-hero">
        <div className="container">
          <p className="account-hero__eyebrow">MY THREAD &amp; CO.</p>
          <h1>
            Welcome back, <span id="account-user-name">{user.name || 'Friend'}</span>
          </h1>
          <p>Manage your account and keep track of every order.</p>
        </div>
      </section>

      {/* ACCOUNT CONTENT */}
      <section className="account-content">
        <div className="container account-dashboard">
          {/* PROFILE SIDEBAR */}
          <aside className="account-profile">
            <div className="profile-avatar" id="profile-avatar">
              {getInitial(user.name)}
            </div>

            <h2 id="profile-name">{user.name || 'User'}</h2>
            <p id="profile-email">{user.email}</p>
            {user.phone && <p className="profile-phone">{user.phone}</p>}

            <div className="profile-divider"></div>

            <nav className="account-nav" aria-label="Account sections">
              <button
                type="button"
                id="tab-orders"
                className={`account-nav__btn ${activeTab === 'orders' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('orders')}
              >
                <span>Your orders</span>
                <span id="nav-orders-count" className="account-nav__badge">
                  {orders.length}
                </span>
              </button>

              <button
                type="button"
                id="tab-profile"
                className={`account-nav__btn ${activeTab === 'profile' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <span>Profile &amp; Address</span>
              </button>
            </nav>

            <div className="profile-divider"></div>

            <button
              id="logout-btn"
              className="btn btn--secondary profile-logout"
              onClick={handleLogout}
            >
              Log out
            </button>
          </aside>

          {/* TAB 1: ORDERS SECTION */}
          {activeTab === 'orders' && (
            <section id="section-orders" className="account-orders">
              <div className="account-orders__header">
                <div>
                  <p className="account-orders__eyebrow">ORDER HISTORY</p>
                  <h2>Your orders</h2>
                </div>
                <span id="orders-count" className="orders-count">
                  {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                </span>
              </div>

              <div id="orders-list" className="orders-list">
                {loading ? (
                  <p style={{ padding: '2rem 0', color: 'var(--color-muted)' }}>Loading your orders...</p>
                ) : orders.length === 0 ? (
                  <div className="empty-orders">
                    <div className="empty-orders__icon">📦</div>
                    <h3>No orders yet</h3>
                    <p>When you place an order, it will appear here.</p>
                    <Link to="/products" className="btn btn--primary">
                      Start shopping
                    </Link>
                  </div>
                ) : (
                  orders.map((order, idx) => {
                    const orderNum = order.order_number || order.orderNumber || `TC-${order.id || idx + 1000}`;
                    const orderDate = new Date(order.created_at || order.date || Date.now()).toLocaleDateString(
                      undefined,
                      { year: 'numeric', month: 'short', day: 'numeric' }
                    );
                    const status = order.status || 'Order placed';
                    const items = Array.isArray(order.items) ? order.items : [];
                    const isExpanded = expandedOrders.has(orderNum);
                    const totalVal = Number(order.total || order.total_amount || 0).toFixed(2);

                    return (
                      <article key={orderNum} className="order-card">
                        <div className="order-card__header">
                          <div>
                            <strong className="order-number">{orderNum}</strong>
                            <p className="order-date">Placed on {orderDate}</p>
                          </div>
                          <span
                            className="order-status"
                            style={{
                              backgroundColor: status.toLowerCase() === 'delivered' ? '#e8f5e9' : '#fff3e0',
                              color: status.toLowerCase() === 'delivered' ? '#2e7d32' : '#e65100',
                            }}
                          >
                            {status}
                          </span>
                        </div>

                        {/* Order items preview */}
                        <div className="order-card__items">
                          {items.map((item, itemIdx) => {
                            const pid = item.product_id || item.productId || 201;
                            const rawPhoto = item.photo_url || item.photoUrl || `/assets/images/products/${pid}.jpg`;
                            const photo = rawPhoto.startsWith('assets/') ? `/${rawPhoto}` : rawPhoto;
                            const productName = item.product_name || item.name || 'Product';
                            const variantParts = [item.color, item.size].filter(Boolean);

                            return (
                              <div key={itemIdx} className="order-product">
                                <img src={photo} alt={productName} />
                                <div>
                                  <p className="order-product__name">{productName}</p>
                                  <p className="order-product__meta">
                                    {variantParts.length ? variantParts.join(' · ') + ' · ' : ''}
                                    Qty {item.quantity}
                                  </p>
                                </div>
                                <span className="order-product__price">
                                  ${(Number(item.price || item.unit_price || 0) * item.quantity).toFixed(2)}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Collapsible details */}
                        {isExpanded && (
                          <div
                            className="order-card__details"
                            style={{ padding: '1rem', background: '#fdfbf7', borderTop: '1px solid var(--color-line)', marginTop: '1rem' }}
                          >
                            <p>
                              <strong>Shipping address:</strong>{' '}
                              {[order.address, order.apartment, order.city, order.state, order.postal_code, order.country]
                                .filter(Boolean)
                                .join(', ') ||
                                order.customer?.address ||
                                'Provided during checkout'}
                            </p>
                            <p><strong>Delivery method:</strong> {order.shipping_method || order.shippingMethod || 'Standard delivery'}</p>
                            <Link to={`/help?order=${encodeURIComponent(orderNum)}#track`} className="link-underline">
                              Track real-time shipment →
                            </Link>
                          </div>
                        )}

                        <div className="order-card__footer">
                          <p className="order-total">
                            Total: <strong>${totalVal}</strong>
                          </p>
                          <button
                            type="button"
                            className="btn btn--outline btn--sm order-toggle-btn"
                            onClick={() => toggleOrderExpand(orderNum)}
                          >
                            {isExpanded ? 'Hide details' : 'View details'}
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          )}

          {/* TAB 2: PROFILE & ADDRESS SETTINGS */}
          {activeTab === 'profile' && (
            <section id="section-profile" className="account-settings">
              <div className="account-settings__header">
                <div>
                  <p className="account-settings__eyebrow">ACCOUNT SETTINGS</p>
                  <h2>Profile &amp; Address</h2>
                </div>
              </div>

              {profileFeedback.text && (
                <div
                  className="account-feedback"
                  style={{
                    display: 'block',
                    padding: '0.75rem',
                    marginBottom: '1.5rem',
                    borderRadius: 'var(--radius-sm)',
                    background: profileFeedback.type === 'success' ? '#eef7ee' : '#fdf2f2',
                    color: profileFeedback.type === 'success' ? '#2e7d32' : 'var(--color-brick)',
                  }}
                >
                  {profileFeedback.text}
                </div>
              )}

              <form id="profile-form" className="account-form" onSubmit={handleProfileSave}>
                {/* Personal Details */}
                <div className="account-form__section">
                  <h3 className="account-form__title">Personal Details</h3>
                  <div className="account-form__grid">
                    <div className="form-group">
                      <label htmlFor="edit-name">Full Name</label>
                      <input
                        type="text"
                        id="edit-name"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        placeholder="Your full name"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-email">
                        Email Address <span className="form-group__note">(Read-only)</span>
                      </label>
                      <input type="email" id="edit-email" value={user.email} disabled />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-phone">Phone Number</label>
                      <input
                        type="tel"
                        id="edit-phone"
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>
                </div>

                {/* Default Shipping Address */}
                <div className="account-form__section">
                  <h3 className="account-form__title">Default Shipping Address</h3>
                  <div className="account-form__grid">
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label htmlFor="edit-address">Street Address</label>
                      <input
                        type="text"
                        id="edit-address"
                        value={savedAddress.address || ''}
                        onChange={(e) => setSavedAddress((prev) => ({ ...prev, address: e.target.value }))}
                        placeholder="House number and street"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-city">City</label>
                      <input
                        type="text"
                        id="edit-city"
                        value={savedAddress.city || ''}
                        onChange={(e) => setSavedAddress((prev) => ({ ...prev, city: e.target.value }))}
                        placeholder="City"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-state">State / Province</label>
                      <input
                        type="text"
                        id="edit-state"
                        value={savedAddress.state || ''}
                        onChange={(e) => setSavedAddress((prev) => ({ ...prev, state: e.target.value }))}
                        placeholder="State"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-postal-code">Postal Code</label>
                      <input
                        type="text"
                        id="edit-postal-code"
                        value={savedAddress.postalCode || ''}
                        onChange={(e) => setSavedAddress((prev) => ({ ...prev, postalCode: e.target.value }))}
                        placeholder="Postal code"
                      />
                    </div>
                  </div>
                </div>

                <div className="account-form__actions">
                  <button type="submit" className="btn btn--primary" id="save-profile-btn">
                    Save Changes
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>
      </section>
    </main>
  );
}
