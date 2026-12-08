export default function DoctorPanel() {
  const stages = [
    { label: 'booked', description: 'Patient scheduled for the time slot' },
    { label: 'checked-in', description: 'Patient arrived at clinic reception' },
    { label: 'in-consultation', description: 'Doctor actively seeing patient' },
    { label: 'completed', description: 'Visit finished and closed' },
  ];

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
          DOCTOR PANEL
        </span>
        <h1 className="ms-heading">Doctor Consultation Panel</h1>
        <p className="ms-subtitle">
          Manage patient visit stages from check-in through consultation completion.
        </p>
      </div>

      <div className="ms-card">
        <h2
          style={{
            fontSize: '1.1rem',
            color: '#163D35',
            marginBottom: '0.75rem',
          }}
        >
          Visit Status Updates (Placeholder)
        </h2>
        <p className="ms-subtitle" style={{ marginBottom: '1rem' }}>
          Live queue actions and status transitions will be connected in Task 4.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {stages.map((stage) => (
            <div
              key={stage.label}
              style={{
                backgroundColor: '#F8F6F0',
                border: '1px solid #E8E3D9',
                borderLeft: '4px solid #D98262',
                borderRadius: 8,
                padding: '0.75rem 0.9rem',
              }}
            >
              <strong
                style={{
                  color: '#163D35',
                  textTransform: 'capitalize',
                  fontSize: '0.92rem',
                }}
              >
                {stage.label}
              </strong>
              <p style={{ fontSize: '0.84rem', color: '#5C6461', marginTop: 4 }}>
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
