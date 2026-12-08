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
        navigate('/login', { replace: true });
        return;
      }
      setSubmitError(err.message || 'Could not book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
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
          PATIENT SCHEDULING
        </span>
        <h1 className="ms-serif" style={{ fontSize: '2rem', color: '#163D35' }}>
          Book an Appointment
        </h1>
        <p className="ms-subtitle">
          Select a specialist, morning slot, and visit mode. Video consultations save 20%.
        </p>
      </div>

      {loadingDoctors && (
        <div className="ms-card-compact">
          <p className="ms-subtitle">Loading doctors...</p>
        </div>
      )}

      {fetchError && (
        <p role="alert" className="ms-alert-error">
          {fetchError}
        </p>
      )}

      {submitError && (
        <p role="alert" className="ms-alert-error">
          {submitError}
        </p>
      )}

      {bookedAppointment && (
        <div className="ms-alert-success">
          <strong>Appointment confirmed!</strong>{' '}
          {bookedAppointment.appointmentNo
            ? `Appointment No: ${bookedAppointment.appointmentNo}`
            : ''}{' '}
          <Link
            to="/my-appointments"
            style={{ color: '#163D35', fontWeight: 700, marginLeft: 8 }}
          >
            View My Appointments →
          </Link>
        </div>
      )}

      <div className="ms-book-grid">
        {/* Left: Booking Form */}
        <form
          onSubmit={handleSubmit}
          className="ms-card"
          style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
        >
          <label className="ms-field">
            <span>Specialist Doctor</span>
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

          <label className="ms-field">
            <span>Appointment Date</span>
            <input
              type="date"
              className="ms-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <div className="ms-field">
            <span>Morning Time Slot</span>
            <div className="ms-slot-grid" role="group" aria-label="Time slot">
              {ALLOWED_TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={
                    timeSlot === slot
                      ? 'ms-slot-pill ms-slot-pill-active'
                      : 'ms-slot-pill'
                  }
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="ms-field">
            <span>Visit Type</span>
            <div className="ms-visit-toggle">
              <button
                type="button"
                onClick={() => setVisitType('in-person')}
                className={
                  visitType === 'in-person'
                    ? 'ms-visit-option ms-visit-option-active'
                    : 'ms-visit-option'
                }
              >
                <div style={{ fontWeight: 700, color: '#163D35' }}>In-Person</div>
                <div style={{ fontSize: '0.8rem', color: '#5C6461', marginTop: 2 }}>
                  Clinic visit · Standard fee
                </div>
              </button>

              <button
                type="button"
                onClick={() => setVisitType('video')}
                className={
                  visitType === 'video'
                    ? 'ms-visit-option ms-visit-option-active'
                    : 'ms-visit-option'
                }
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 700, color: '#163D35' }}>Video</span>
                  <span
                    style={{
                      backgroundColor: '#D98262',
                      color: '#FFFFFF',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '0.1rem 0.45rem',
                      borderRadius: 4,
                    }}
                  >
                    20% OFF
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#5C6461', marginTop: 2 }}>
                  Remote consultation
                </div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || loadingDoctors}
            className="ms-btn-primary"
            style={{ marginTop: '0.25rem', padding: '0.8rem 1.2rem' }}
          >
            {submitting ? 'Confirming Booking...' : 'Confirm Appointment'}
          </button>
        </form>

        {/* Right: Live Booking Summary */}
        <aside
          className="ms-card"
          style={{
            backgroundColor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: '#D98262',
              textTransform: 'uppercase',
            }}
          >
            Booking Summary
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.92rem' }}>
            <div>
              <span style={{ color: '#5C6461', fontSize: '0.8rem' }}>Doctor</span>
              <div style={{ fontWeight: 700, color: '#163D35' }}>
                {selectedDoctor ? selectedDoctor.name : 'Not selected'}
              </div>
              {selectedDoctor && (
                <div style={{ fontSize: '0.82rem', color: '#5C6461' }}>
                  {selectedDoctor.specialization}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#5C6461' }}>Date</span>
              <strong>{date}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#5C6461' }}>Time Slot</span>
              <strong>{timeSlot}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#5C6461' }}>Visit Type</span>
              <strong style={{ textTransform: 'capitalize' }}>{visitType}</strong>
            </div>
          </div>

          <div
            className="ms-highlight-box"
            style={{
              marginTop: '0.4rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>Payable fee: ₹{payableFee !== null ? payableFee : '___'}</span>
            {visitType === 'video' && selectedDoctor && (
              <span
                style={{
                  fontSize: '0.76rem',
                  color: '#5C6461',
                  textDecoration: 'line-through',
                }}
              >
                ₹{selectedDoctor.consultationFee}
              </span>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
