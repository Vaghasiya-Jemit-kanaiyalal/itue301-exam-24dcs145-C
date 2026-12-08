import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';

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
        const data = await apiRequest('/doctors');
        const list = Array.isArray(data) ? data : data.doctors || [];
        if (!active) return;
        setDoctors(list);
        const firstAvailable = list.find((doc) => doc.isAvailable !== false);
        if (firstAvailable?._id) {
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        if (active) {
          setFetchError(err.message || 'Failed to load doctors');
        }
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
  }, []);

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
        body: JSON.stringify({
          doctorId,
          date,
          timeSlot,
          visitType,
        }),
      });
      setBookedAppointment(data.appointment || data);
    } catch (err) {
      setSubmitError(err.message || 'Could not book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      style={{
        maxWidth: 560,
        margin: '1.5rem auto',
        backgroundColor: '#ffffff',
        padding: '1.75rem',
        borderRadius: 10,
        border: '1px solid #e5e7eb',
      }}
    >
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>
        Book an Appointment
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
        Choose a specialist, date, time slot, and visit mode.
      </p>

      {loadingDoctors && <p>Loading doctors...</p>}

      {fetchError && (
        <p
          role="alert"
          style={{
            backgroundColor: '#fee2e2',
            color: '#b91c1c',
            padding: '0.6rem 0.75rem',
            borderRadius: 6,
            marginBottom: '1rem',
          }}
        >
          {fetchError}
        </p>
      )}

      {submitError && (
        <p
          role="alert"
          style={{
            backgroundColor: '#fee2e2',
            color: '#b91c1c',
            padding: '0.6rem 0.75rem',
            borderRadius: 6,
            marginBottom: '1rem',
          }}
        >
          {submitError}
        </p>
      )}

      {bookedAppointment && (
        <div
          style={{
            backgroundColor: '#dcfce7',
            color: '#166534',
            padding: '0.75rem 1rem',
            borderRadius: 6,
            marginBottom: '1rem',
          }}
        >
          <strong>Appointment confirmed!</strong>{' '}
          {bookedAppointment.appointmentNo
            ? `Ref: ${bookedAppointment.appointmentNo}`
            : ''}{' '}
          <Link
            to="/my-appointments"
            style={{ color: '#15803d', fontWeight: 700, marginLeft: 6 }}
          >
            View My Appointments
          </Link>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Doctor</span>
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            disabled={loadingDoctors || doctors.length === 0}
            required
            style={{
              padding: '0.5rem 0.65rem',
              borderRadius: 6,
              border: '1px solid #d1d5db',
            }}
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

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            style={{
              padding: '0.5rem 0.65rem',
              borderRadius: 6,
              border: '1px solid #d1d5db',
            }}
          />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Time Slot</span>
          <select
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            required
            style={{
              padding: '0.5rem 0.65rem',
              borderRadius: 6,
              border: '1px solid #d1d5db',
            }}
          >
            {ALLOWED_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Visit Type</span>
          <select
            value={visitType}
            onChange={(e) => setVisitType(e.target.value)}
            required
            style={{
              padding: '0.5rem 0.65rem',
              borderRadius: 6,
              border: '1px solid #d1d5db',
            }}
          >
            <option value="in-person">In-Person</option>
            <option value="video">Video (20% off)</option>
          </select>
        </label>

        <div
          style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: 8,
            padding: '0.75rem 1rem',
            fontWeight: 600,
            color: '#1e3a8a',
          }}
        >
          Payable fee: ₹{payableFee !== null ? payableFee : '___'}
        </div>

        <button
          type="submit"
          disabled={submitting || loadingDoctors}
          style={{
            padding: '0.65rem',
            borderRadius: 6,
            border: 'none',
            backgroundColor: submitting ? '#93c5fd' : '#2563eb',
            color: '#ffffff',
            fontWeight: 600,
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? 'Booking...' : 'Book Appointment'}
        </button>
      </form>
    </section>
  );
}
