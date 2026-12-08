import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

function EyeIcon({ open }) {
  return open ? (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.11 1 12c.69-1.64 1.7-3.13 2.94-4.36" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.89 11 8a11.05 11.05 0 0 1-4.18 5.26" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function LoginPage() {
  const { user, token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    return (
      <section className="ms-card" style={{ maxWidth: 540, margin: '2.5rem auto', textAlign: 'center' }}>
        <span
          style={{
            display: 'inline-block',
            backgroundColor: '#DCE8DF',
            color: '#163D35',
            padding: '0.25rem 0.75rem',
            borderRadius: 9999,
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: '0.75rem',
          }}
        >
          Signed In · {role}
        </span>
        <h1 className="ms-serif" style={{ fontSize: '1.85rem', color: '#163D35' }}>
          Welcome back, {user?.name || 'User'}
        </h1>
        <p className="ms-subtitle" style={{ marginBottom: '1.35rem' }}>
          Manage your clinic bookings or visit workflow below.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {role !== 'doctor' && (
            <>
              <Link
                to="/book"
                className="ms-btn-primary"
                style={{ textDecoration: 'none' }}
              >
                Book Appointment
              </Link>
              <Link
                to="/my-appointments"
                style={{
                  textDecoration: 'none',
                  padding: '0.68rem 1.1rem',
                  borderRadius: 8,
                  backgroundColor: '#DCE8DF',
                  color: '#163D35',
                  fontWeight: 600,
                }}
              >
                My Appointments
              </Link>
            </>
          )}
          {role === 'doctor' && (
            <Link
              to="/doctor"
              className="ms-btn-accent"
              style={{ textDecoration: 'none', padding: '0.68rem 1.1rem' }}
            >
              Doctor Panel
            </Link>
          )}
        </div>
      </section>
    );
  }

  const switchMode = (nextMode) => {
    setError('');
    setShowPassword(false);
    setMode(nextMode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, phone, password };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      login(data.user, data.token);
      navigate(data.user?.role === 'doctor' ? '/doctor' : '/book');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const tabButtonStyle = (active) => ({
    flex: 1,
    padding: '0.6rem 0.85rem',
    border: 'none',
    borderRadius: 8,
    backgroundColor: active ? '#163D35' : 'transparent',
    color: active ? '#FFFFFF' : '#5C6461',
    fontWeight: active ? 700 : 600,
    fontSize: '0.92rem',
    cursor: 'pointer',
    transition: 'background-color 0.16s ease, color 0.16s ease',
  });

  return (
    <section
      className="ms-card"
      style={{
        maxWidth: 480,
        width: '100%',
        margin: '2rem auto',
        padding: '2.25rem 2.25rem',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '1.35rem' }}>
        <span
          style={{
            display: 'inline-block',
            backgroundColor: '#DCE8DF',
            color: '#163D35',
            fontSize: '0.74rem',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            padding: '0.24rem 0.75rem',
            borderRadius: 9999,
            marginBottom: '0.65rem',
          }}
        >
          Patient & Clinic Portal
        </span>
        <h1
          className="ms-serif"
          style={{
            fontSize: '2rem',
            fontWeight: 700,
            color: '#163D35',
            lineHeight: 1.15,
          }}
        >
          {mode === 'login' ? 'Sign in to MediSlot' : 'Create your account'}
        </h1>
        <p className="ms-subtitle">
          {mode === 'login'
            ? 'Access your booked consultations and clinic schedule.'
            : 'Register in seconds to book morning in-person or video visits.'}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Authentication mode"
        style={{
          display: 'flex',
          backgroundColor: '#F8F6F0',
          border: '1px solid #E8E3D9',
          borderRadius: 10,
          padding: 4,
          marginBottom: '1.35rem',
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          onClick={() => switchMode('login')}
          style={tabButtonStyle(mode === 'login')}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          onClick={() => switchMode('register')}
          style={tabButtonStyle(mode === 'register')}
        >
          Sign Up
        </button>
      </div>

      {error && (
        <p role="alert" className="ms-alert-error" style={{ marginBottom: '1rem' }}>
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        {mode === 'register' && (
          <>
            <label className="ms-field">
              <span>Full Name</span>
              <input
                type="text"
                className="ms-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Enter your full name"
              />
            </label>

            <label className="ms-field">
              <span>Phone Number</span>
              <input
                type="tel"
                className="ms-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="10-digit mobile number (e.g. 9876543210)"
              />
            </label>
          </>
        )}

        <label className="ms-field">
          <span>Email Address</span>
          <input
            type="email"
            className="ms-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />
        </label>

        <label className="ms-field">
          <span>Password</span>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              className="ms-input"
              style={{ width: '100%', paddingRight: '2.75rem' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Enter password (min. 6 characters)"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: '0.65rem',
                background: 'none',
                border: 'none',
                color: '#5C6461',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: '0.2rem',
              }}
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="ms-btn-primary"
          style={{ marginTop: '0.35rem', padding: '0.78rem 1.2rem', width: '100%' }}
        >
          {loading
            ? 'Please wait...'
            : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
        </button>
      </form>

      <p
        style={{
          marginTop: '1.35rem',
          paddingTop: '1rem',
          borderTop: '1px solid #E8E3D9',
          textAlign: 'center',
          fontSize: '0.9rem',
          color: '#5C6461',
        }}
      >
        {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
        <button
          type="button"
          onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
          style={{
            background: 'none',
            border: 'none',
            color: '#163D35',
            fontWeight: 700,
            textDecoration: 'underline',
            textUnderlineOffset: 3,
            cursor: 'pointer',
            padding: 0,
            fontSize: 'inherit',
          }}
        >
          {mode === 'login' ? 'Sign Up' : 'Sign In'}
        </button>
      </p>
    </section>
  );
}
