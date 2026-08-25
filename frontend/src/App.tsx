// ============================================
// PashuCare — App Router & Entry Gateway
// ============================================

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { I18nProvider } from './i18n';
import { useAuthStore, useNetworkStore } from './stores';
import { MainLayout } from './components/layout';
import { HomePage } from './pages/HomePage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { AnimalsPage, AnimalDetailPage, AddAnimalPage } from './pages/AnimalsPages';
import { ReportPage } from './pages/ReportPage';
import { AIAssessmentPage } from './pages/AIAssessmentPage';
import { FindVetPage } from './pages/FindVetPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { AlertsPage } from './pages/AlertsPage';
import { CaseMessagesPage } from './pages/CaseMessagesPage';
import { AppointmentDetailPage, CasesPage, CaseDetailPage, ProfilePage } from './pages/OtherPages';
import { useEffect } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';

// Network status listener
function NetworkListener() {
  const setOnline = useNetworkStore((s) => s.setOnline);
  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [setOnline]);
  return null;
}

// Root Route Gateway: Displays Central Login page by default if unauthenticated
function RootGateway() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const role = useAuthStore((s) => s.role);

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Cross-portal role redirection if token belongs to another persona
  if (role === 'VET') {
    window.location.href = 'http://localhost:5174';
    return null;
  }
  if (role === 'GOVERNMENT') {
    window.location.href = 'http://localhost:5175';
    return null;
  }

  return <Navigate to="/dashboard" replace />;
}

// Protected route wrapper for authenticated farmer portal routes
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function App() {
  return (
    <ErrorBoundary>
      <I18nProvider>
        <BrowserRouter>
          <NetworkListener />
          <Routes>
            {/* Primary Entry Gateway (Defaults to Central Login) */}
            <Route path="/" element={<RootGateway />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Protected farmer routes with main layout */}
            <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<HomePage />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/my-animals" element={<AnimalsPage />} />
              <Route path="/my-animals/add" element={<AddAnimalPage />} />
              <Route path="/my-animals/:animalId" element={<AnimalDetailPage />} />
              <Route path="/report" element={<ReportPage />} />
              <Route path="/farmer/health-report" element={<ReportPage />} />
              <Route path="/farmer/health-report/:caseId" element={<ReportPage />} />
              <Route path="/ai-assessment/:caseId" element={<AIAssessmentPage />} />
              <Route path="/find-vet" element={<FindVetPage />} />
              <Route path="/appointments" element={<AppointmentsPage />} />
              <Route path="/appointments/:id" element={<AppointmentDetailPage />} />
              <Route path="/my-cases" element={<CasesPage />} />
              <Route path="/my-cases/:caseId" element={<CaseDetailPage />} />
              <Route path="/my-cases/:caseId/chat" element={<CaseMessagesPage />} />
              <Route path="/messages/:caseId" element={<CaseMessagesPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </I18nProvider>
    </ErrorBoundary>
  );
}

export default App;
