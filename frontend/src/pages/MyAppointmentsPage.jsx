import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import AppointmentCard from '../components/AppointmentCard.jsx';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function fetchAppointments() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/appointments/my', { token });
        const list = Array.isArray(data) ? data : data.appointments || [];
        if (active) {
          setAppointments(list);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/login', { replace: true });
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchAppointments();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');
    setActionMessage('');

    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    const targetId = target?._id || appointmentNo;

    try {
      const data = await apiRequest(
        `/appointments/${encodeURIComponent(targetId)}/cancel`,
        {
          method: 'PATCH',
          token,
        }
      );
      const updated = data.appointment || data;
      setAppointments((prev) =>
        prev.map((item) =>
          item._id === updated._id || item.appointmentNo === appointmentNo
            ? { ...item, ...updated }
            : item
        )
      );
      setActionMessage(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login', { replace: true });
        return;
      }
      setActionError(err.message || 'Could not cancel appointment');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      <div
        className="ms-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem',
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
            PATIENT APPOINTMENTS
          </span>
          <h1 className="ms-serif" style={{ fontSize: '2rem', color: '#163D35' }}>
            My Appointments
          </h1>
          <p className="ms-subtitle">
            Track upcoming visits, consultation fees, and appointment status.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <div
            style={{
              backgroundColor: '#F8F6F0',
              border: '1px solid #E8E3D9',
              borderRadius: 10,
              padding: '0.55rem 0.95rem',
              fontSize: '0.84rem',
              display: 'flex',
              gap: '1rem',
            }}
          >
            <span>
              Total: <strong style={{ color: '#163D35' }}>{appointments.length}</strong>
            </span>
            <span>
              Upcoming: <strong style={{ color: '#163D35' }}>{bookedCount}</strong>
            </span>
            <span>
              Completed: <strong style={{ color: '#163D35' }}>{completedCount}</strong>
            </span>
          </div>

          <Link
            to="/book"
            className="ms-btn-primary"
            style={{ textDecoration: 'none' }}
          >
            + Book New Slot
          </Link>
        </div>
      </div>

      {/* Filters Bar */}
      <div
        className="ms-card-compact"
        style={{
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
        }}
      >
        <label className="ms-field" style={{ minWidth: 200, flex: '1 1 200px' }}>
          <span>Status</span>
          <select
            className="ms-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="ms-field" style={{ minWidth: 200, flex: '1 1 200px' }}>
          <span>Visit Type</span>
          <select
            className="ms-select"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <div
          style={{
            fontSize: '0.86rem',
            color: '#163D35',
            backgroundColor: '#DCE8DF',
            padding: '0.58rem 0.95rem',
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          Showing {filteredAppointments.length} of {appointments.length}
        </div>
      </div>

      {loading && (
        <div className="ms-card-compact">
          <p className="ms-subtitle">Loading your appointments...</p>
        </div>
      )}

      {error && (
        <p role="alert" className="ms-alert-error">
          {error}
        </p>
      )}

      {actionError && (
        <p role="alert" className="ms-alert-error">
          {actionError}
        </p>
      )}

      {actionMessage && (
        <p role="status" className="ms-alert-success">
          {actionMessage}
        </p>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="ms-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <h2 className="ms-heading" style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>
            No appointments yet
          </h2>
          <p className="ms-subtitle" style={{ marginBottom: '1.25rem' }}>
            Reserve your first morning slot with a MediSlot specialist.
          </p>
          <Link
            to="/book"
            className="ms-btn-primary"
            style={{ textDecoration: 'none', display: 'inline-block' }}
          >
            Book Your First Appointment
          </Link>
        </div>
      )}

      {!loading &&
        !error &&
        appointments.length > 0 &&
        filteredAppointments.length === 0 && (
          <div className="ms-card-compact">
            <p className="ms-subtitle">
              No appointments match the selected filters.
            </p>
          </div>
        )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || appt.doctorName || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
