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

  const navLinkStyle = (path) => {
    const isActive = location.pathname === path;
    return {
      color: isActive ? '#FFFFFF' : '#DCE8DF',
      backgroundColor: isActive ? 'rgba(217, 130, 98, 0.24)' : 'transparent',
      borderBottom: isActive ? '2px solid #D98262' : '2px solid transparent',
      padding: '0.35rem 0.65rem',
      borderRadius: 6,
      textDecoration: 'none',
      fontWeight: isActive ? 600 : 500,
      fontSize: '0.93rem',
      transition: 'background-color 0.15s ease, color 0.15s ease',
    };
  };

  return (
    <header
      style={{
        backgroundColor: '#163D35',
        color: '#FFFFFF',
        borderBottom: '3px solid #D98262',
        padding: '0.85rem 1.5rem',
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
            gap: '0.85rem',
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
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: '#D98262',
              }}
            />
            MediSlot
          </Link>

          {!token && (
            <Link to="/" style={navLinkStyle('/')}>
              Login
            </Link>
          )}

          {token && (
            <>
              <Link to="/book" style={navLinkStyle('/book')}>
                Book Appointment
              </Link>
              <Link
                to="/my-appointments"
                style={navLinkStyle('/my-appointments')}
              >
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link to="/doctor" style={navLinkStyle('/doctor')}>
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
                padding: '0.25rem 0.65rem',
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
