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
      <section
        style={{
          maxWidth: 480,
          margin: '2rem auto',
          backgroundColor: '#ffffff',
          padding: '1.5rem',
          borderRadius: 10,
          border: '1px solid #e5e7eb',
        }}
      >
        <h1 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
          Welcome back, {user?.name || 'User'}
        </h1>
        <p style={{ color: '#4b5563', marginBottom: '1rem' }}>
          Signed in as <strong>{role}</strong>.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/book" style={{ color: '#2563eb', fontWeight: 600 }}>
            Book Appointment
          </Link>
          <Link
            to="/my-appointments"
            style={{ color: '#2563eb', fontWeight: 600 }}
          >
            My Appointments
          </Link>
          {role === 'doctor' && (
            <Link to="/doctor" style={{ color: '#2563eb', fontWeight: 600 }}>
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
      style={{
        maxWidth: 440,
        margin: '1.5rem auto',
        backgroundColor: '#ffffff',
        padding: '1.75rem',
        borderRadius: 10,
        border: '1px solid #e5e7eb',
      }}
    >
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>
        {mode === 'login' ? 'Sign in to MediSlot' : 'Create MediSlot Account'}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
        Book and track clinic appointments easily.
      </p>

      {error && (
        <p
          role="alert"
          style={{
            backgroundColor: '#fee2e2',
            color: '#b91c1c',
            padding: '0.6rem 0.75rem',
            borderRadius: 6,
            marginBottom: '1rem',
            fontSize: '0.9rem',
          }}
        >
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
      >
        {mode === 'register' && (
          <>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span>Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Aarav Mehta"
                style={{ padding: '0.5rem 0.65rem', borderRadius: 6, border: '1px solid #d1d5db' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span>Phone</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                placeholder="9876543210"
                style={{ padding: '0.5rem 0.65rem', borderRadius: 6, border: '1px solid #d1d5db' }}
              />
            </label>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span>Role</span>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                style={{ padding: '0.5rem 0.65rem', borderRadius: 6, border: '1px solid #d1d5db' }}
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </>
        )}

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            style={{ padding: '0.5rem 0.65rem', borderRadius: 6, border: '1px solid #d1d5db' }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            placeholder="Minimum 6 characters"
            style={{ padding: '0.5rem 0.65rem', borderRadius: 6, border: '1px solid #d1d5db' }}
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop: '0.25rem',
            padding: '0.6rem',
            borderRadius: 6,
            border: 'none',
            backgroundColor: loading ? '#93c5fd' : '#2563eb',
            color: '#ffffff',
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading
            ? 'Please wait...'
            : mode === 'login'
              ? 'Login'
              : 'Register'}
        </button>
      </form>

      <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#4b5563' }}>
        {mode === 'login' ? "Don't have an account? " : 'Already registered? '}
        <button
          type="button"
          onClick={() => {
            setError('');
            setMode(mode === 'login' ? 'register' : 'login');
          }}
          style={{
            background: 'none',
            border: 'none',
            color: '#2563eb',
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {mode === 'login' ? 'Register' : 'Login'}
        </button>
      </p>
    </section>
  );
}
