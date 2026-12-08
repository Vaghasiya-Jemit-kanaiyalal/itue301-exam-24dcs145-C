import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_STYLE_MAP = {
  booked: { bg: '#E5EEF5', color: '#1E4E75', border: '#C5D8E8' },
  'checked-in': { bg: '#DCECE8', color: '#135D53', border: '#B8D8D0' },
  'in-consultation': { bg: '#FAEAE3', color: '#B45334', border: '#F0C8B8' },
  completed: { bg: '#DCE8DF', color: '#163D35', border: '#BBD1C1' },
  cancelled: { bg: '#EFECE6', color: '#5C6461', border: '#DDD7CC' },
};

const NEXT_STATUS_ACTION = {
  booked: { next: 'checked-in', label: 'Check In Patient' },
  'checked-in': { next: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { next: 'completed', label: 'Mark Completed' },
};

const VISIT_STAGES = [
  { step: '01', label: 'booked', title: 'Booked' },
  { step: '02', label: 'checked-in', title: 'Checked-In' },
  { step: '03', label: 'in-consultation', title: 'In-Consultation' },
  { step: '04', label: 'completed', title: 'Completed' },
];

function formatDateDDMMYYYY(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''));
  return match ? `${match[3]}/${match[2]}/${match[1]}` : String(value || '');
}

export default function DoctorPanel() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loadingQueue, setLoadingQueue] = useState(true);
  const [updatingApptId, setUpdatingApptId] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDoctorQueue() {
      setLoadingQueue(true);
      setError('');

      try {
        const queueData = await apiRequest('/appointments/doctor', { token });
        if (!active) return;
        setAppointments(
          Array.isArray(queueData) ? queueData : queueData.appointments || []
        );
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/login', { replace: true });
          return;
        }
        setError(err.message || 'Unable to load doctor workspace');
      } finally {
        if (active) {
          setLoadingQueue(false);
        }
      }
    }

    loadDoctorQueue();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (appt) => {
    const action = NEXT_STATUS_ACTION[appt.status];
    if (!action) return;

    setError('');
    setStatusNote('');
    setUpdatingApptId(appt._id);

    try {
      const data = await apiRequest(`/appointments/${appt._id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status: action.next }),
      });
      const updated = data.appointment || data;
      setAppointments((prev) =>
        prev.map((item) =>
          item._id === updated._id ? { ...item, ...updated } : item
        )
      );
      setStatusNote(`${updated.appointmentNo} moved to ${updated.status}.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setError(err.message || 'Failed to update appointment status');
    } finally {
      setUpdatingApptId(null);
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
            Welcome, {user?.name || 'Doctor'}. View booked appointments and advance patient visit stages.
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

      {/* Full-width Live Doctor Queue & Status Updates */}
      <div className="ms-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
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
              Patient Queue & Status Updates
            </span>
            <h2 className="ms-heading" style={{ fontSize: '1.3rem', marginTop: 4 }}>
              Booked Appointments ({appointments.length})
            </h2>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {VISIT_STAGES.map((s) => (
              <span
                key={s.label}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  backgroundColor: '#F8F6F0',
                  border: '1px solid #E8E3D9',
                  color: '#5C6461',
                  padding: '0.22rem 0.6rem',
                  borderRadius: 6,
                }}
              >
                {s.step} {s.title}
              </span>
            ))}
          </div>
        </div>

        {loadingQueue && <p className="ms-subtitle">Loading patient queue...</p>}

        {!loadingQueue && appointments.length === 0 && (
          <div
            style={{
              backgroundColor: '#F8F6F0',
              border: '1px solid #E8E3D9',
              borderRadius: 10,
              padding: '1.75rem',
              textAlign: 'center',
            }}
          >
            <p className="ms-subtitle">
              No appointments found for your queue yet.
            </p>
          </div>
        )}

        {!loadingQueue && appointments.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {appointments.map((appt) => {
              const badge = STATUS_STYLE_MAP[appt.status] || STATUS_STYLE_MAP.cancelled;
              const action = NEXT_STATUS_ACTION[appt.status];

              return (
                <article
                  key={appt._id || appt.appointmentNo}
                  style={{
                    backgroundColor: '#F8F6F0',
                    border: '1px solid #E8E3D9',
                    borderRadius: 10,
                    padding: '1.1rem 1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.6rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                      <strong style={{ color: '#163D35', fontSize: '1rem' }}>
                        {appt.appointmentNo}
                      </strong>
                      {appt.visitType === 'video' && (
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '0.14rem 0.48rem',
                            borderRadius: 4,
                            backgroundColor: '#D98262',
                            color: '#FFFFFF',
                          }}
                        >
                          VIDEO
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <span
                        style={{
                          backgroundColor: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.border}`,
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          padding: '0.2rem 0.7rem',
                          borderRadius: 9999,
                          textTransform: 'capitalize',
                        }}
                      >
                        {appt.status}
                      </span>

                      {action && (
                        <button
                          type="button"
                          disabled={updatingApptId === appt._id}
                          onClick={() => handleAdvanceStatus(appt)}
                          className="ms-btn-primary"
                          style={{ padding: '0.42rem 0.95rem', fontSize: '0.84rem' }}
                        >
                          {updatingApptId === appt._id ? 'Updating...' : action.label}
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                      gap: '0.55rem 1.25rem',
                      fontSize: '0.9rem',
                    }}
                  >
                    <div>
                      <span style={{ color: '#5C6461', fontSize: '0.76rem' }}>Patient</span>
                      <div style={{ fontWeight: 700, color: '#163D35' }}>
                        {appt.patientId?.name || 'Patient'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: '#5C6461', fontSize: '0.76rem' }}>Doctor</span>
                      <div style={{ fontWeight: 600 }}>
                        {appt.doctorId?.name || 'Doctor'}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: '#5C6461', fontSize: '0.76rem' }}>Date & Slot</span>
                      <div style={{ fontWeight: 600 }}>
                        {formatDateDDMMYYYY(appt.date)} · {appt.timeSlot}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: '#5C6461', fontSize: '0.76rem' }}>Visit Type</span>
                      <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>
                        {appt.visitType}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: '#5C6461', fontSize: '0.76rem' }}>Fee</span>
                      <div style={{ fontWeight: 700, color: '#163D35' }}>₹{appt.fee}</div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
