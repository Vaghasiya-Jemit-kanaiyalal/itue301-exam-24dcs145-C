import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header
      style={{
        backgroundColor: '#111827',
        color: '#ffffff',
        padding: '0.85rem 1.5rem',
      }}
    >
      <nav
        style={{
          maxWidth: 960,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <Link
            to="/"
            style={{ color: '#ffffff', textDecoration: 'none', fontWeight: 700 }}
          >
            MediSlot
          </Link>
          {!token && (
            <Link to="/" style={{ color: '#d1d5db', textDecoration: 'none' }}>
              Login
            </Link>
          )}
          {token && (
            <>
              <Link
                to="/book"
                style={{ color: '#d1d5db', textDecoration: 'none' }}
              >
                Book Appointment
              </Link>
              <Link
                to="/my-appointments"
                style={{ color: '#d1d5db', textDecoration: 'none' }}
              >
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link
                  to="/doctor"
                  style={{ color: '#d1d5db', textDecoration: 'none' }}
                >
                  Doctor Panel
                </Link>
              )}
            </>
          )}
        </div>

        {token && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.9rem', color: '#9ca3af' }}>
              {user?.name || 'User'} ({role})
            </span>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: 6,
                border: 'none',
                backgroundColor: '#ef4444',
                color: '#ffffff',
                cursor: 'pointer',
              }}
            >
              Logout
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
