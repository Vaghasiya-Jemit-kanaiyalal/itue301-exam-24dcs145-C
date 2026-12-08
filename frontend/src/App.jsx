import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Suspense
        fallback={
          <main className="ms-main">
            <div className="ms-card" style={{ textAlign: 'center' }}>
              <p className="ms-subtitle">Loading doctor tools…</p>
            </div>
          </main>
        }
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <main className="ms-main">
                <LoginPage />
              </main>
            }
          />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <main className="ms-main">
                  <BookAppointmentPage />
                </main>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute>
                <main className="ms-main">
                  <MyAppointmentsPage />
                </main>
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute requiredRole="doctor">
                <main className="ms-main">
                  <DoctorPanel />
                </main>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
