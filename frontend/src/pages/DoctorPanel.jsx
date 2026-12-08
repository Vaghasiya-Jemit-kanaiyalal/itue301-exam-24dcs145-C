import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const VISIT_STAGES = [
  {
    step: '01',
    label: 'booked',
    title: 'Booked',
    description: 'Appointment confirmed for the patient’s morning slot.',
    badgeBg: '#E5EEF5',
    badgeColor: '#1E4E75',
  },
  {
    step: '02',
    label: 'checked-in',
    title: 'Checked-In',
    description: 'Patient has arrived at reception and is queued for consultation.',
    badgeBg: '#DCECE8',
    badgeColor: '#135D53',
  },
  {
    step: '03',
    label: 'in-consultation',
    title: 'In-Consultation',
    description: 'Doctor is currently consulting with the patient.',
    badgeBg: '#FAEAE3',
    badgeColor: '#B45334',
  },
  {
    step: '04',
    label: 'completed',
    title: 'Completed',
    description: 'Consultation finished and visit closed.',
    badgeBg: '#DCE8DF',
    badgeColor: '#163D35',
  },
];

export default function DoctorPanel() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDoctors() {
      setLoadingDoctors(true);
      try {
        const data = await apiRequest('/doctors', { token });
        const list = Array.isArray(data) ? data : data.doctors || [];
        if (active) setDoctors(list);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/login', { replace: true });
          return;
        }
        setError(err.message || 'Unable to load clinic roster');
      } finally {
        if (active) setLoadingDoctors(false);
      }
    }
    loadDoctors();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleToggleAvailability = async (doctor) => {
    setError('');
    setStatusNote('');
    setTogglingId(doctor._id);
    try {
      const data = await apiRequest(`/doctors/${doctor._id}`, {
        method: 'PATCH',
        token,
      });
      const updated = data.doctor || data;
      setDoctors((prev) =>
        prev.map((d) => (d._id === updated._id ? { ...d, ...updated } : d))
      );
      setStatusNote(
        `${updated.name} is now ${updated.isAvailable ? 'Available' : 'Unavailable'} (cache invalidated).`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setError(err.message || 'Failed to update availability');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div
        className="ms-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-block',
              backgroundColor: '#DCE8DF',
              color: '#163D35',
              fontSize: '0.76rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              padding: '0.24rem 0.72rem',
              borderRadius: 9999,
              marginBottom: '0.5rem',
            }}
          >
            DOCTOR WORKSPACE
          </span>
          <h1 className="ms-serif" style={{ fontSize: '2rem', color: '#163D35' }}>
            Doctor Consultation Panel
          </h1>
          <p className="ms-subtitle">
            Welcome, {user?.name || 'Doctor'}. Track patient visit stages and manage clinic availability.
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#F8F6F0',
            border: '1px solid #E8E3D9',
            borderRadius: 10,
            padding: '0.6rem 1rem',
            fontSize: '0.85rem',
            color: '#163D35',
            fontWeight: 600,
          }}
        >
          Morning Hours · 09:00 – 12:30
        </div>
      </div>

      {error && (
        <p role="alert" className="ms-alert-error">
          {error}
        </p>
      )}

      {statusNote && (
        <p role="status" className="ms-alert-success">
          {statusNote}
        </p>
      )}

      <div className="ms-book-grid">
        {/* Left: Status Updates Placeholder */}
        <div className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <span
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: '#D98262',
                textTransform: 'uppercase',
              }}
            >
              Visit Flow
            </span>
            <h2 className="ms-heading" style={{ fontSize: '1.3rem', marginTop: 4 }}>
              Patient Status Updates (Placeholder)
            </h2>
            <p className="ms-subtitle">
              Appointments advance strictly forward in four stages via{' '}
              <code>PATCH /api/v1/appointments/:id/status</code>.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {VISIT_STAGES.map((stage) => (
              <div
                key={stage.label}
                style={{
                  backgroundColor: '#F8F6F0',
                  border: '1px solid #E8E3D9',
                  borderRadius: 10,
                  padding: '0.9rem 1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.85rem' }}>
                  <span
                    className="ms-serif"
                    style={{ fontSize: '1.1rem', fontWeight: 700, color: '#D98262' }}
                  >
                    {stage.step}
                  </span>
                  <div>
                    <strong style={{ color: '#163D35', fontSize: '0.98rem' }}>
                      {stage.title}
                    </strong>
                    <p style={{ fontSize: '0.84rem', color: '#5C6461', marginTop: 2 }}>
                      {stage.description}
                    </p>
                  </div>
                </div>

                <span
                  style={{
                    backgroundColor: stage.badgeBg,
                    color: stage.badgeColor,
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    padding: '0.2rem 0.65rem',
                    borderRadius: 9999,
                    textTransform: 'capitalize',
                  }}
                >
                  {stage.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Doctor Availability Control */}
        <aside className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <span
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
                color: '#D98262',
                textTransform: 'uppercase',
              }}
            >
              Clinic Roster
            </span>
            <h2 className="ms-heading" style={{ fontSize: '1.25rem', marginTop: 4 }}>
              Doctor Availability
            </h2>
            <p className="ms-subtitle">
              Toggle availability to update live booking slots and invalidate cache.
            </p>
          </div>

          {loadingDoctors && <p className="ms-subtitle">Loading doctors...</p>}

          {!loadingDoctors && doctors.length === 0 && (
            <p className="ms-subtitle">No doctors found in roster.</p>
          )}

          {!loadingDoctors && doctors.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  style={{
                    backgroundColor: '#F8F6F0',
                    border: '1px solid #E8E3D9',
                    borderRadius: 10,
                    padding: '0.8rem 0.95rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: '#163D35', fontSize: '0.94rem' }}>
                      {doc.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#5C6461' }}>
                      {doc.specialization} · ₹{doc.consultationFee}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={togglingId === doc._id}
                    onClick={() => handleToggleAvailability(doc)}
                    style={{
                      padding: '0.38rem 0.78rem',
                      borderRadius: 7,
                      border: '1px solid #E8E3D9',
                      backgroundColor: doc.isAvailable ? '#DCE8DF' : '#EFECE6',
                      color: doc.isAvailable ? '#163D35' : '#5C6461',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      cursor: togglingId === doc._id ? 'not-allowed' : 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {togglingId === doc._id
                      ? 'Saving...'
                      : doc.isAvailable
                        ? 'Available'
                        : 'Unavailable'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
