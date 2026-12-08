import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getLinkClass = (path) =>
    location.pathname === path
      ? 'ms-nav-link ms-nav-link-active'
      : 'ms-nav-link';

  return (
    <header
      style={{
        backgroundColor: '#163D35',
        color: '#FFFFFF',
        padding: '0.9rem 1.5rem',
      }}
    >
      <nav
        style={{
          maxWidth: 980,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to="/"
            style={{
              color: '#FFFFFF',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '1.15rem',
              letterSpacing: '-0.01em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              marginRight: '0.5rem',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                width: 9,
                height: 9,
                borderRadius: '50%',
                backgroundColor: '#D98262',
              }}
            />
            MediSlot
          </Link>

          {!token && (
            <Link to="/" className={getLinkClass('/')}>
              Login
            </Link>
          )}

          {token && (
            <>
              <Link to="/book" className={getLinkClass('/book')}>
                Book Appointment
              </Link>
              <Link
                to="/my-appointments"
                className={getLinkClass('/my-appointments')}
              >
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link to="/doctor" className={getLinkClass('/doctor')}>
                  Doctor Panel
                </Link>
              )}
            </>
          )}
        </div>

        {token && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span
              style={{
                fontSize: '0.85rem',
                backgroundColor: '#DCE8DF',
                color: '#163D35',
                padding: '0.28rem 0.7rem',
                borderRadius: 9999,
                fontWeight: 600,
              }}
            >
              {user?.name || 'User'} · {role}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="ms-btn-accent"
            >
              Logout
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
