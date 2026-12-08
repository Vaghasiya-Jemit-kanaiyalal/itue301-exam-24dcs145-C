import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function computePayableFee(consultationFee, visitType) {
  if (typeof consultationFee !== 'number') return null;
  return visitType === 'video'
    ? Math.round(consultationFee * 0.8)
    : consultationFee;
}

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState(ALLOWED_TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookedAppointment, setBookedAppointment] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadDoctors() {
      setLoadingDoctors(true);
      setFetchError('');
      try {
        const data = await apiRequest('/doctors', { token });
        const list = Array.isArray(data) ? data : data.doctors || [];
        if (!active) return;
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable !== false);
        if (firstAvailable?._id) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/login', { replace: true });
          return;
        }
        setFetchError(err.message || 'Failed to load doctors');
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    }

    loadDoctors();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // Derived during render (not stored in separate state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? computePayableFee(selectedDoctor.consultationFee, visitType)
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setBookedAppointment(null);

    if (!doctorId) {
      setSubmitError('Please select a doctor.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });
      setBookedAppointment(data.appointment || data);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setSubmitError(err.message || 'Could not book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className="ms-card"
      style={{
        maxWidth: 580,
        margin: '1.5rem auto',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          backgroundColor: '#DCE8DF',
          color: '#163D35',
          fontSize: '0.78rem',
          fontWeight: 700,
          padding: '0.22rem 0.65rem',
          borderRadius: 9999,
          marginBottom: '0.65rem',
        }}
      >
        PATIENT SCHEDULING
      </div>

      <h1 className="ms-heading">Book an Appointment</h1>
      <p className="ms-subtitle" style={{ marginBottom: '1.25rem' }}>
        Choose a specialist, date, time slot, and visit mode. Video visits include a 20% fee discount.
      </p>

      {loadingDoctors && (
        <p className="ms-subtitle" style={{ marginBottom: '0.75rem' }}>
          Loading doctors...
        </p>
      )}

      {fetchError && (
        <p role="alert" className="ms-alert-error" style={{ marginBottom: '1rem' }}>
          {fetchError}
        </p>
      )}

      {submitError && (
        <p role="alert" className="ms-alert-error" style={{ marginBottom: '1rem' }}>
          {submitError}
        </p>
      )}

      {bookedAppointment && (
        <div className="ms-alert-success" style={{ marginBottom: '1rem' }}>
          <strong>Appointment booked!</strong>{' '}
          {bookedAppointment.appointmentNo
            ? `Appointment No: ${bookedAppointment.appointmentNo}`
            : ''}{' '}
          <Link
            to="/my-appointments"
            style={{ color: '#163D35', fontWeight: 700, marginLeft: 6 }}
          >
            View My Appointments
          </Link>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <label className="ms-field">
          <span>Doctor</span>
          <select
            className="ms-select"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            disabled={loadingDoctors || doctors.length === 0}
            required
          >
            <option value="">-- Select a doctor --</option>
            {doctors.map((doc) => (
              <option
                key={doc._id}
                value={doc._id}
                disabled={doc.isAvailable === false}
              >
                {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                {doc.isAvailable === false ? ' [Unavailable]' : ''}
              </option>
            ))}
          </select>
        </label>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
          }}
        >
          <label className="ms-field">
            <span>Date</span>
            <input
              type="date"
              className="ms-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="ms-field">
            <span>Time Slot</span>
            <select
              className="ms-select"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {ALLOWED_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="ms-field">
          <span>Visit Type</span>
          <select
            className="ms-select"
            value={visitType}
            onChange={(e) => setVisitType(e.target.value)}
            required
          >
            <option value="in-person">In-Person</option>
            <option value="video">Video (20% off)</option>
          </select>
        </label>

        <div
          className="ms-highlight-box"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>Payable fee: ₹{payableFee !== null ? payableFee : '___'}</span>
          {visitType === 'video' && (
            <span
              style={{
                backgroundColor: '#D98262',
                color: '#FFFFFF',
                fontSize: '0.75rem',
                fontWeight: 700,
                padding: '0.18rem 0.55rem',
                borderRadius: 4,
              }}
            >
              20% VIDEO SAVING
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting || loadingDoctors}
          className="ms-btn-primary"
        >
          {submitting ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>
    </section>
  );
}
