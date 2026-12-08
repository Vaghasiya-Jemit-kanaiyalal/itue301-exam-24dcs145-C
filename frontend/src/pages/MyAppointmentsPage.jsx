import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import AppointmentCard from '../components/AppointmentCard.jsx';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchAppointments() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/appointments/my');
        const list = Array.isArray(data) ? data : data.appointments || [];
        if (active) {
          setAppointments(list);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load appointments');
        }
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
  }, []);

  const handleCancel = async (appointmentNo) => {
    setError('');
    setActionMessage('');
    try {
      await apiRequest(`/appointments/${encodeURIComponent(appointmentNo)}/cancel`, {
        method: 'PATCH',
      });
      setAppointments((prev) =>
        prev.map((item) =>
          item.appointmentNo === appointmentNo
            ? { ...item, status: 'cancelled' }
            : item
        )
      );
      setActionMessage(`Appointment ${appointmentNo} has been cancelled.`);
    } catch (err) {
      setError(err.message || 'Could not cancel appointment');
    }
  };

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

      {!loading && appointments.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {appointments.map((appt) => (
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
