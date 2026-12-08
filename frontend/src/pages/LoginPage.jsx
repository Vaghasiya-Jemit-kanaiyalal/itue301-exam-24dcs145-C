import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { user, token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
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
        <h1 className="ms-heading">Welcome back, {user?.name || 'User'}</h1>
        <p className="ms-subtitle" style={{ marginBottom: '1.35rem' }}>
          Manage your clinic bookings or visit workflow below.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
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
    padding: '0.58rem 0.75rem',
    border: 'none',
    borderRadius: 8,
    backgroundColor: active ? '#DCE8DF' : 'transparent',
    color: active ? '#163D35' : '#252B29',
    fontWeight: active ? 700 : 600,
    fontSize: '0.94rem',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease, color 0.15s ease',
  });

  const roundedInputStyle = {
    padding: '0.68rem 0.95rem',
    borderRadius: 12,
    border: '1px solid #E8E3D9',
    backgroundColor: '#FFFFFF',
    color: '#252B29',
    fontSize: '0.95rem',
    outline: 'none',
  };

  return (
    <section
      style={{
        maxWidth: 480,
        width: '100%',
        margin: '2.25rem auto',
        backgroundColor: '#FFFFFF',
        border: '1px solid #E8E3D9',
        borderRadius: 12,
        padding: '2.25rem 2.25rem',
        boxShadow: '0 8px 24px rgba(37, 43, 41, 0.08)',
      }}
    >
      <h1
        style={{
          textAlign: 'center',
          fontFamily: 'Georgia, Cambria, "Times New Roman", serif',
          fontSize: '1.85rem',
          fontWeight: 700,
          color: '#163D35',
          marginBottom: '1.4rem',
        }}
      >
        MediSlot
      </h1>

      <div
        role="tablist"
        aria-label="Authentication mode"
        style={{
          display: 'flex',
          backgroundColor: '#F8F6F0',
          border: '1px solid #E8E3D9',
          borderRadius: 10,
          padding: 3,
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
          Sign up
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
                style={roundedInputStyle}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Aarav Mehta"
              />
            </label>

            <label className="ms-field">
              <span>Phone (10 digits)</span>
              <input
                type="tel"
                style={roundedInputStyle}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="9876543210"
              />
            </label>
          </>
        )}

        <label className="ms-field">
          <span>Email Address</span>
          <input
            type="email"
            style={roundedInputStyle}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="ms-field">
          <span>Password</span>
          <input
            type="password"
            style={roundedInputStyle}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </label>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.35rem' }}>
          <button
            type="submit"
            disabled={loading}
            className="ms-btn-primary"
            style={{ minWidth: 150, padding: '0.68rem 1.75rem' }}
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Login'
                : 'Signup'}
          </button>
        </div>
      </form>

      <p
        style={{
          marginTop: '1.35rem',
          textAlign: 'center',
          fontSize: '0.9rem',
          color: '#252B29',
        }}
      >
        {mode === 'login' ? "Don't Have Account? " : 'Already Have Account? '}
        <button
          type="button"
          onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
          style={{
            background: 'none',
            border: 'none',
            color: '#D98262',
            fontWeight: 600,
            textDecoration: 'underline',
            textUnderlineOffset: 3,
            cursor: 'pointer',
            padding: 0,
            fontSize: 'inherit',
          }}
        >
          {mode === 'login' ? 'Signup' : 'Sign In'}
        </button>
      </p>
    </section>
  );
}
