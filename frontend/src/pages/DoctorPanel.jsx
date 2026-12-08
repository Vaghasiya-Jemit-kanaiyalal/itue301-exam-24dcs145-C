import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

export default function DoctorPanel() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDoctorQueue() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/appointments/doctor');
        const list = Array.isArray(data) ? data : data.appointments || [];
        if (active) {
          setAppointments(list);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load doctor queue');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDoctorQueue();
    return () => {
      active = false;
    };
  }, []);

  const handleAdvanceStatus = async (appointmentNo, nextStatus) => {
    setError('');
    try {
      await apiRequest(`/appointments/${encodeURIComponent(appointmentNo)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setAppointments((prev) =>
        prev.map((item) =>
          item.appointmentNo === appointmentNo
            ? { ...item, status: nextStatus }
            : item
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update visit status');
    }
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="ms-card">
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
          DOCTOR WORKFLOW PANEL
        </span>
        <h1 className="ms-heading">Doctor Consultation Queue</h1>
        <p className="ms-subtitle">
          Move patients through check-in, active consultation, and completion.
        </p>
      </div>

      {loading && (
        <div className="ms-card-compact">
          <p className="ms-subtitle">Loading patient queue...</p>
        </div>
      )}

      {error && (
        <p role="alert" className="ms-alert-error">
          {error}
        </p>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="ms-card-compact">
          <p className="ms-subtitle">No appointments in your queue right now.</p>
        </div>
      )}

      {!loading && appointments.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {appointments.map((appt) => {
            const nextStatus = NEXT_STATUS[appt.status];
            return (
              <article
                key={appt._id || appt.appointmentNo}
                className="ms-card-compact"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                }}
              >
                <div>
                  <strong style={{ color: '#163D35' }}>{appt.appointmentNo}</strong>
                  <div style={{ fontSize: '0.92rem', marginTop: '0.2rem' }}>
                    Patient: <strong>{appt.patientId?.name || 'Patient'}</strong> ·{' '}
                    {appt.timeSlot} ({appt.visitType})
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#5C6461' }}>
                    Status: <strong style={{ textTransform: 'capitalize' }}>{appt.status}</strong>
                  </div>
                </div>

                {nextStatus && (
                  <button
                    type="button"
                    className="ms-btn-primary"
                    onClick={() => handleAdvanceStatus(appt.appointmentNo, nextStatus)}
                  >
                    Mark as {nextStatus}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
