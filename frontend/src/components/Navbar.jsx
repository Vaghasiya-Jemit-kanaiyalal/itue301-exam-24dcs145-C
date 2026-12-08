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

  const isHomeActive =
    location.pathname === '/' &&
    location.hash !== '#doctors' &&
    location.hash !== '#specialities';
  const isDoctorsActive =
    location.pathname === '/' && location.hash === '#doctors';
  const isSpecialitiesActive =
    location.pathname === '/' && location.hash === '#specialities';

  const getClass = (active) =>
    active ? 'ms-nav-link ms-nav-link-active' : 'ms-nav-link';

  const displayName = user?.name ? user.name.trim().split(/\s+/)[0] : 'User';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header
      style={{
        backgroundColor: '#163D35',
        color: '#FFFFFF',
        padding: '0.72rem 1.25rem',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      <nav className="ms-nav-grid">
        {/* Left: Brand */}
        <div className="ms-nav-left">
          <Link
            to="/"
            style={{
              color: '#FFFFFF',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '1.15rem',
              letterSpacing: '-0.015em',
              whiteSpace: 'nowrap',
            }}
          >
            MediSlot
          </Link>
        </div>

        {/* Center: Primary Navigation */}
        <div className="ms-nav-center">
          <Link to="/" className={getClass(isHomeActive)}>
            Home
          </Link>

          <Link to="/#doctors" className={getClass(isDoctorsActive)}>
            Doctors
          </Link>

          <Link to="/#specialities" className={getClass(isSpecialitiesActive)}>
            Specialities
          </Link>

          {token && role !== 'doctor' && (
            <Link
              to="/my-appointments"
              className={getClass(location.pathname === '/my-appointments')}
            >
              My Appointments
            </Link>
          )}

          {token && role === 'doctor' && (
            <Link
              to="/doctor"
              className={getClass(location.pathname === '/doctor')}
            >
              Doctor Panel
            </Link>
          )}
        </div>

        {/* Right: User & CTA */}
        <div className="ms-nav-right">
          {!token ? (
            <Link
              to="/login"
              className={getClass(location.pathname === '/login')}
            >
              Login
            </Link>
          ) : (
            <div
              title={`${user?.name || 'User'} (${role})`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                color: '#F8F6F0',
                fontSize: '0.84rem',
                fontWeight: 500,
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  backgroundColor: '#DCE8DF',
                  color: '#163D35',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                {initial}
              </span>
              <span>{displayName}</span>
              <span style={{ color: '#DCE8DF', opacity: 0.75, fontSize: '0.76rem' }}>
                ({role})
              </span>
            </div>
          )}

          <Link to="/book" className="ms-nav-cta">
            Book Appointment
          </Link>

          {token && (
            <button
              type="button"
              onClick={handleLogout}
              className="ms-nav-logout"
            >
              Logout
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
