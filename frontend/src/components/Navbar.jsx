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
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      <nav
        style={{
          maxWidth: 1180,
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
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to="/"
            style={{
              color: '#FFFFFF',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '1.22rem',
              letterSpacing: '-0.015em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginRight: '0.9rem',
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

          <Link to="/" className={getLinkClass('/')}>
            Home
          </Link>

          <a href="/#doctors" className="ms-nav-link">
            Doctors
          </a>

          <a href="/#specialities" className="ms-nav-link">
            Specialities
          </a>

          {token && (
            <Link
              to="/my-appointments"
              className={getLinkClass('/my-appointments')}
            >
              My Appointments
            </Link>
          )}

          {token && role === 'doctor' && (
            <Link to="/doctor" className={getLinkClass('/doctor')}>
              Doctor Panel
            </Link>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {!token ? (
            <Link to="/login" className={getLinkClass('/login')}>
              Login
            </Link>
          ) : (
            <span
              style={{
                fontSize: '0.84rem',
                backgroundColor: '#DCE8DF',
                color: '#163D35',
                padding: '0.3rem 0.75rem',
                borderRadius: 9999,
                fontWeight: 600,
              }}
            >
              {user?.name || 'User'} · {role}
            </span>
          )}

          <Link
            to="/book"
            style={{
              backgroundColor: '#D98262',
              color: '#FFFFFF',
              textDecoration: 'none',
              padding: '0.46rem 0.95rem',
              borderRadius: 8,
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            Book Appointment
          </Link>

          {token && (
            <button
              type="button"
              onClick={handleLogout}
              style={{
                backgroundColor: 'transparent',
                color: '#DCE8DF',
                border: '1px solid rgba(220, 232, 223, 0.4)',
                padding: '0.42rem 0.8rem',
                borderRadius: 8,
                fontWeight: 600,
                fontSize: '0.86rem',
                cursor: 'pointer',
              }}
            >
              Logout
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
