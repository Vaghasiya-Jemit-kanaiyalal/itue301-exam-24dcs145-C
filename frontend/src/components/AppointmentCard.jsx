const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#e5e7eb', color: '#4b5563' },
};

function formatDateDDMMYYYY(value) {
  if (!value) return '';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    return value;
  }
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }
  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: 10,
        padding: '1rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <strong style={{ fontSize: '1rem' }}>{appointmentNo}</strong>
          {visitType === 'video' && (
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.15rem 0.5rem',
                borderRadius: 4,
                backgroundColor: '#ede9fe',
                color: '#6d28d9',
                letterSpacing: '0.03em',
              }}
            >
              VIDEO
            </span>
          )}
        </div>

        <span
          style={{
            ...badgeStyle,
            fontSize: '0.8rem',
            fontWeight: 600,
            padding: '0.2rem 0.65rem',
            borderRadius: 9999,
            textTransform: 'capitalize',
          }}
        >
          {status}
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '0.45rem 1rem',
          fontSize: '0.92rem',
          color: '#374151',
        }}
      >
        <div>
          <strong>Doctor:</strong> {doctorName}
        </div>
        <div>
          <strong>Date:</strong> {formatDateDDMMYYYY(date)}
        </div>
        <div>
          <strong>Time Slot:</strong> {timeSlot}
        </div>
        <div>
          <strong>Visit Type:</strong> {visitType}
        </div>
        <div>
          <strong>Fee:</strong> ₹{fee}
        </div>
      </div>

      {status === 'booked' && typeof onCancel === 'function' && (
        <div style={{ marginTop: '0.25rem' }}>
          <button
            type="button"
            onClick={() => onCancel(appointmentNo)}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: 6,
              border: 'none',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
