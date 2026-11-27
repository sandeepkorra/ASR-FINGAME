import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { DashboardPage } from './pages/DashboardPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ScenariosPage } from './pages/ScenariosPage';
import { ClassroomsPage } from './pages/ClassroomsPage';
import { TeacherScenarioBuilderPage } from './pages/TeacherScenarioBuilderPage';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading session...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export const AppContent = () => {
  const { t, user } = useAuth();
  const location = useLocation();
  const showAppFooter = !(location.pathname === '/' && !user);

  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/simulator"
            element={
              <ProtectedRoute>
                <SimulatorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portfolio"
            element={
              <ProtectedRoute>
                <PortfolioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scenarios"
            element={
              <ProtectedRoute>
                <ScenariosPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/classrooms"
            element={
              <ProtectedRoute>
                <ClassroomsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/scenarios"
            element={
              <ProtectedRoute>
                <TeacherScenarioBuilderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {showAppFooter && <footer
        style={{
          borderTop: '1px solid var(--border-color)',
          padding: '1.5rem',
          textAlign: 'center',
          fontSize: '0.825rem',
          color: 'var(--text-muted)',
          background: 'rgba(10, 15, 29, 0.9)',
        }}
      >
        <p>
          <strong>ASR_FinGamiiedSimulator</strong> • Gamified Financial Literacy for Students in Alluri Sitharama Raju District, Andhra Pradesh.
        </p>
        <p style={{ marginTop: '0.35rem', color: '#10b981' }}>
          {t.noticeVirtual}
        </p>
      </footer>}
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}
