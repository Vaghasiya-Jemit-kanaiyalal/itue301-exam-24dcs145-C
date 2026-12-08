import { useAuth } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  const { user } = useAuth();

  return (
    <div>
      <Navbar user={user} />
      <main style={{ maxWidth: 800, margin: '2rem auto', padding: '0 1rem' }}>
        <HomePage />
      </main>
    </div>
  );
}
