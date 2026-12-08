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
        navigate('/', { replace: true });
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

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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
              fontSize: '0.78rem',
              fontWeight: 700,
              padding: '0.2rem 0.65rem',
              borderRadius: 9999,
              marginBottom: '0.5rem',
            }}
          >
            PATIENT APPOINTMENTS
          </span>
          <h1 className="ms-heading">My Appointments</h1>
          <p className="ms-subtitle">
            Track upcoming visits, consultation fees, and appointment status.
          </p>
        </div>

        <Link
          to="/book"
          className="ms-btn-primary"
          style={{ textDecoration: 'none' }}
        >
          + Book New Slot
        </Link>
      </div>

      <div
        className="ms-card-compact"
        style={{
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          backgroundColor: '#FFFFFF',
        }}
      >
        <label className="ms-field" style={{ minWidth: 190, flex: '1 1 190px' }}>
          <span>Filter by Status</span>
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

        <label className="ms-field" style={{ minWidth: 190, flex: '1 1 190px' }}>
          <span>Filter by Visit Type</span>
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
            fontSize: '0.88rem',
            color: '#163D35',
            backgroundColor: '#DCE8DF',
            padding: '0.52rem 0.85rem',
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
        <div className="ms-card" style={{ textAlign: 'center' }}>
          <p className="ms-subtitle" style={{ marginBottom: '1rem' }}>
            You have no appointments booked yet.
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
