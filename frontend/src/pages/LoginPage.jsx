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
  const [selectedRole, setSelectedRole] = useState('patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) {
    return (
      <section className="ms-card" style={{ maxWidth: 520, margin: '2rem auto' }}>
        <span
          style={{
            display: 'inline-block',
            backgroundColor: '#DCE8DF',
            color: '#163D35',
            padding: '0.25rem 0.7rem',
            borderRadius: 9999,
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: '0.75rem',
          }}
        >
          Signed In · {role}
        </span>
        <h1 className="ms-heading">Welcome back, {user?.name || 'User'}</h1>
        <p className="ms-subtitle" style={{ marginBottom: '1.25rem' }}>
          Manage your clinic bookings or visit workflow from the links below.
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, phone, password, role: selectedRole };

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

  return (
    <section
      className="ms-card"
      style={{
        maxWidth: 460,
        margin: '1.75rem auto',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          backgroundColor: '#DCE8DF',
          color: '#163D35',
          fontSize: '0.78rem',
          fontWeight: 700,
          padding: '0.22rem 0.65rem',
          borderRadius: 9999,
          marginBottom: '0.65rem',
          letterSpacing: '0.02em',
        }}
      >
        MEDISLOT CLINIC PORTAL
      </div>

      <h1 className="ms-heading">
        {mode === 'login' ? 'Sign in to MediSlot' : 'Create MediSlot Account'}
      </h1>
      <p className="ms-subtitle" style={{ marginBottom: '1.25rem' }}>
        Book and track clinic appointments without waiting in line.
      </p>

      {error && (
        <p role="alert" className="ms-alert-error" style={{ marginBottom: '1rem' }}>
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}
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
                placeholder="Aarav Mehta"
              />
            </label>

            <label className="ms-field">
              <span>Phone</span>
              <input
                type="tel"
                className="ms-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="9876543210"
              />
            </label>

            <label className="ms-field">
              <span>Role</span>
              <select
                className="ms-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </>
        )}

        <label className="ms-field">
          <span>Email</span>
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
          <input
            type="password"
            className="ms-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            placeholder="Minimum 6 characters"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="ms-btn-primary"
          style={{ marginTop: '0.25rem' }}
        >
          {loading
            ? 'Please wait...'
            : mode === 'login'
              ? 'Login'
              : 'Register'}
        </button>
      </form>

      <p
        style={{
          marginTop: '1.15rem',
          paddingTop: '1rem',
          borderTop: '1px solid #E8E3D9',
          fontSize: '0.9rem',
          color: '#5C6461',
        }}
      >
        {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
        <button
          type="button"
          className="ms-btn-link"
          onClick={() => {
            setError('');
            setMode(mode === 'login' ? 'register' : 'login');
          }}
        >
          {mode === 'login' ? 'Register' : 'Login'}
        </button>
      </p>
    </section>
  );
}
