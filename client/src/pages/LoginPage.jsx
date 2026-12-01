import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    newPassword: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const { user, login, signup, resetPassword } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/account');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const showMsg = (text, type = 'error') => {
    setMessage({ text, type });
  };

  const switchMode = (nextMode) => {
    setMessage({ type: '', text: '' });
    setMode(nextMode);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await login(formData.email, formData.password);
      showMsg('Welcome back!', 'success');
      setTimeout(() => navigate('/account'), 800);
    } catch (err) {
      showMsg(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      showMsg('Passwords do not match.', 'error');
      return;
    }
    if (formData.password.length < 6) {
      showMsg('Password must be at least 6 characters.', 'error');
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      await signup(formData.name, formData.email, formData.password);
      showMsg('Welcome to Thread & Co.!', 'success');
      setTimeout(() => navigate('/account'), 900);
    } catch (err) {
      showMsg(err.message || 'Signup failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      showMsg('New passwords do not match.', 'error');
      return;
    }
    if (formData.newPassword.length < 6) {
      showMsg('Password must be at least 6 characters.', 'error');
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await resetPassword(formData.email, formData.newPassword);
      showMsg(res.message || 'Password reset successfully! Please log in.', 'success');
      setFormData((prev) => ({ ...prev, password: '', confirmPassword: '', newPassword: '' }));
      setTimeout(() => setMode('login'), 1500);
    } catch (err) {
      showMsg(err.message || 'Unable to reset password.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getEyebrow = () => {
    if (mode === 'login') return 'WELCOME BACK';
    if (mode === 'signup') return 'JOIN US';
    return 'ACCOUNT RECOVERY';
  };

  const getTitle = () => {
    if (mode === 'login') return 'Login';
    if (mode === 'signup') return 'Sign Up';
    return 'Reset password';
  };

  const getSubtitle = () => {
    if (mode === 'login') return 'Enter your details to continue shopping.';
    if (mode === 'signup') return 'Create a Thread & Co. account to make shopping easier.';
    return 'Enter your registered email and choose a new password.';
  };

  return (
    <main className="account-page">
      <div className="container account-layout">
        {/* LEFT SIDE */}
        <section className="account-intro">
          <p className="account-intro__eyebrow">YOUR THREAD &amp; CO. ACCOUNT</p>
          <h1>
            Made for your <span>everyday.</span>
          </h1>
          <p className="account-intro__text">
            Log in or sign up to keep track of your orders, save your favourite pieces and make every checkout a little easier.
          </p>

          <div className="account-benefits">
            <div className="account-benefit">
              <span>01</span>
              <div>
                <strong>Live order tracking</strong>
                <p>Track the progress of your shipments from dispatch to door.</p>
              </div>
            </div>

            <div className="account-benefit">
              <span>02</span>
              <div>
                <strong>Exclusive perks &amp; coupons</strong>
                <p>Members get early access to drops and member-only promotions.</p>
              </div>
            </div>

            <div className="account-benefit">
              <span>03</span>
              <div>
                <strong>Fast checkout</strong>
                <p>Save shipping addresses and payment details for quick ordering.</p>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT SIDE: FORM */}
        <section className="account-card">
          {/* Two prominent mode buttons: Login & Sign Up */}
          <div className="account-mode-tabs" role="tablist" aria-label="Account options">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`account-mode-btn ${mode === 'login' ? 'is-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`account-mode-btn ${mode === 'signup' ? 'is-active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Sign Up
            </button>
          </div>

          <div className="account-card__header">
            <p className="account-card__eyebrow" id="form-eyebrow">{getEyebrow()}</p>
            <h2 id="form-title">{getTitle()}</h2>
            <p id="form-subtitle">{getSubtitle()}</p>
          </div>

          {message.text && (
            <div
              className={`account-message is-${message.type}`}
              id="account-message"
              role="alert"
              style={{
                display: 'block',
                padding: '0.75rem',
                marginBottom: '1rem',
                borderRadius: 'var(--radius-sm)',
                background: message.type === 'success' ? '#eef7ee' : '#fdf2f2',
                color: message.type === 'success' ? '#2e7d32' : 'var(--color-brick)',
                border: `1px solid ${message.type === 'success' ? '#c8e6c9' : '#ffcdd2'}`,
              }}
            >
              {message.text}
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form id="login-form" className="account-form" onSubmit={handleLoginSubmit} noValidate>
              <div className="account-field">
                <label htmlFor="login-email">Email address</label>
                <input
                  type="email"
                  id="login-email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="account-field">
                <div className="password-label">
                  <label htmlFor="login-password">Password</label>
                  <button
                    type="button"
                    className="forgot-password"
                    onClick={() => switchMode('forgot')}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="login-password"
                    name="password"
                    required
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword((p) => !p)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary account-submit"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          )}

          {/* SIGNUP FORM */}
          {mode === 'signup' && (
            <form id="signup-form" className="account-form" onSubmit={handleSignupSubmit} noValidate>
              <div className="account-field">
                <label htmlFor="signup-name">Full name</label>
                <input
                  type="text"
                  id="signup-name"
                  name="name"
                  required
                  placeholder="Jane Doe"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="account-field">
                <label htmlFor="signup-email">Email address</label>
                <input
                  type="email"
                  id="signup-email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="account-field">
                <label htmlFor="signup-password">Password</label>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="signup-password"
                    name="password"
                    required
                    placeholder="At least 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword((p) => !p)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="account-field">
                <label htmlFor="confirm-password">Confirm password</label>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="confirm-password"
                    name="confirmPassword"
                    required
                    placeholder="Repeat your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword((p) => !p)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary account-submit"
                disabled={loading}
              >
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>
          )}

          {/* FORGOT PASSWORD FORM */}
          {mode === 'forgot' && (
            <form id="forgot-form" className="account-form" onSubmit={handleForgotSubmit} noValidate>
              <div className="account-field">
                <label htmlFor="forgot-email">Registered email</label>
                <input
                  type="email"
                  id="forgot-email"
                  name="email"
                  required
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="account-field">
                <label htmlFor="forgot-new-password">New password</label>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="forgot-new-password"
                    name="newPassword"
                    required
                    placeholder="At least 6 characters"
                    value={formData.newPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword((p) => !p)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="account-field">
                <label htmlFor="forgot-confirm-password">Confirm new password</label>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="forgot-confirm-password"
                    name="confirmPassword"
                    required
                    placeholder="Repeat new password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="toggle-password"
                    onClick={() => setShowPassword((p) => !p)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary account-submit"
                disabled={loading}
              >
                {loading ? 'Updating password...' : 'Reset password'}
              </button>
            </form>
          )}

          <div className="account-switch">
            <p id="switch-text">
              {mode === 'login'
                ? 'New to Thread & Co.?'
                : mode === 'signup'
                ? 'Already have an account?'
                : 'Remember your password?'}
            </p>
            <button
              type="button"
              id="switch-form-btn"
              onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
            >
              {mode === 'login' ? 'Sign Up' : 'Login'}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
