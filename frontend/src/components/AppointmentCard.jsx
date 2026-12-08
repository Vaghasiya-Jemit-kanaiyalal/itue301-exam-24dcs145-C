const STATUS_COLOR_MAP = {
  booked: { backgroundColor: '#E5EEF5', color: '#1E4E75', borderColor: '#C5D8E8' },
  'checked-in': { backgroundColor: '#DCECE8', color: '#135D53', borderColor: '#B8D8D0' },
  'in-consultation': { backgroundColor: '#FAEAE3', color: '#B45334', borderColor: '#F0C8B8' },
  completed: { backgroundColor: '#DCE8DF', color: '#163D35', borderColor: '#BBD1C1' },
  cancelled: { backgroundColor: '#EFECE6', color: '#5C6461', borderColor: '#DDD7CC' },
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
      className="ms-card-compact"
      style={{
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
          gap: '0.75rem',
          flexWrap: 'wrap',
          paddingBottom: '0.55rem',
          borderBottom: '1px solid #E8E3D9',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <strong style={{ fontSize: '1.02rem', color: '#163D35' }}>
            {appointmentNo}
          </strong>
          {visitType === 'video' && (
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.16rem 0.55rem',
                borderRadius: 4,
                backgroundColor: '#D98262',
                color: '#FFFFFF',
                letterSpacing: '0.04em',
              }}
            >
              VIDEO
            </span>
          )}
        </div>

        <span
          style={{
            backgroundColor: badgeStyle.backgroundColor,
            color: badgeStyle.color,
            border: `1px solid ${badgeStyle.borderColor}`,
            fontSize: '0.8rem',
            fontWeight: 600,
            padding: '0.2rem 0.7rem',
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
          gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
          gap: '0.5rem 1rem',
          fontSize: '0.92rem',
          color: '#252B29',
        }}
      >
        <div>
          <span style={{ color: '#5C6461', fontSize: '0.82rem' }}>Doctor</span>
          <div style={{ fontWeight: 600 }}>{doctorName}</div>
        </div>
        <div>
          <span style={{ color: '#5C6461', fontSize: '0.82rem' }}>Date</span>
          <div style={{ fontWeight: 600 }}>{formatDateDDMMYYYY(date)}</div>
        </div>
        <div>
          <span style={{ color: '#5C6461', fontSize: '0.82rem' }}>Time Slot</span>
          <div style={{ fontWeight: 600 }}>{timeSlot}</div>
        </div>
        <div>
          <span style={{ color: '#5C6461', fontSize: '0.82rem' }}>Visit Type</span>
          <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>
            {visitType}
          </div>
        </div>
        <div>
          <span style={{ color: '#5C6461', fontSize: '0.82rem' }}>Fee</span>
          <div style={{ fontWeight: 700, color: '#163D35' }}>₹{fee}</div>
        </div>
      </div>

      {status === 'booked' && typeof onCancel === 'function' && (
        <div style={{ paddingTop: '0.2rem' }}>
          <button
            type="button"
            onClick={() => onCancel(appointmentNo)}
            className="ms-btn-danger-outline"
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
