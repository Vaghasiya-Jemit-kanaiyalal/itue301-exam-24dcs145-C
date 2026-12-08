export default function Navbar({ user }) {
  return (
    <header style={{ padding: '1rem 1.5rem', background: '#111827', color: '#fff' }}>
      <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', justifyContent: 'space-between' }}>
        <strong>MediSlot</strong>
        <span>{user ? user.name : 'Guest'}</span>
      </div>
    </header>
  );
}
