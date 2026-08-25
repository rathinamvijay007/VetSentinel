import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { OfflineProvider } from './context/OfflineContext';
import { ToastProvider } from './context/ToastContext';
import { TopBar } from './components/common/TopBar';
import { Sidebar } from './components/common/Sidebar';
import { MobileNavigation } from './components/common/MobileNavigation';
import { OfflineSyncBar } from './components/common/OfflineSyncBar';
import { ToastContainer } from './components/common/ToastContainer';

import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CasesPage } from './pages/CasesPage';
import { CaseDetailPage } from './pages/CaseDetailPage';
import { FarmerRecordsPage } from './pages/FarmerRecordsPage';
import { FarmerDetailPage } from './pages/FarmerDetailPage';
import { AnimalRecordsPage } from './pages/AnimalRecordsPage';
import { AnimalDetailPage } from './pages/AnimalDetailPage';
import { DiseasesDatabasePage } from './pages/DiseasesDatabasePage';
import { DiseaseCenterPage } from './pages/DiseaseCenterPage';
import { LiveMapPage } from './pages/LiveMapPage';
import { OutbreakMonitorPage } from './pages/OutbreakMonitorPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { TreatmentsPage } from './pages/TreatmentsPage';
import { VaccinationsPage } from './pages/VaccinationsPage';
import { InventoryPage } from './pages/InventoryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

function AppContent() {
  const { isAuthenticated } = useAuth();
  const [activePage, setActivePage] = useState('dashboard');
  const [isEnteringWorkspace, setIsEnteringWorkspace] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState('1023');
  const [selectedFarmerId, setSelectedFarmerId] = useState('farm-1');
  const [selectedAnimalId, setSelectedAnimalId] = useState('anim-1023');

  useEffect(() => {
    const pageRoot = document.querySelector('.page-motion-root');
    const page = pageRoot?.firstElementChild;
    const sections = page ? Array.from(page.children) : [];
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('scroll-reveal', 'is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    sections.forEach((section, index) => {
      section.classList.add('scroll-reveal');
      section.style.setProperty('--reveal-delay', `${Math.min(index * 70, 350)}ms`);
      observer.observe(section);
    });
    return () => observer.disconnect();
  }, [activePage]);

  const handleWorkspacePointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    event.currentTarget.style.setProperty('--pointer-x', `${x}%`);
    event.currentTarget.style.setProperty('--pointer-y', `${y}%`);
  };

  const handleLoginSuccess = () => {
    setActivePage('dashboard');
    setIsEnteringWorkspace(true);
    window.setTimeout(() => setIsEnteringWorkspace(false), 2200);
  };

  if (!isAuthenticated && !isEnteringWorkspace) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const renderMainContent = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            setActivePage={setActivePage}
            setSelectedCaseId={(id) => {
              setSelectedCaseId(id);
              setActivePage('case-detail');
            }}
          />
        );
      case 'cases':
        return (
          <CasesPage
            setActivePage={setActivePage}
            setSelectedCaseId={(id) => {
              setSelectedCaseId(id);
              setActivePage('case-detail');
            }}
          />
        );
      case 'critical':
        return (
          <CasesPage
            criticalOnly
            setActivePage={setActivePage}
            setSelectedCaseId={(id) => {
              setSelectedCaseId(id);
              setActivePage('case-detail');
            }}
          />
        );
      case 'case-detail':
        return <CaseDetailPage caseId={selectedCaseId} setActivePage={setActivePage} />;
      case 'farmers':
        return (
          <FarmerRecordsPage
            setActivePage={setActivePage}
            setSelectedFarmerId={(id) => {
              setSelectedFarmerId(id);
              setActivePage('farmer-detail');
            }}
          />
        );
      case 'farmer-detail':
        return <FarmerDetailPage farmerId={selectedFarmerId} setActivePage={setActivePage} />;
      case 'animals':
        return (
          <AnimalRecordsPage
            setActivePage={setActivePage}
            setSelectedAnimalId={(id) => {
              setSelectedAnimalId(id);
              setActivePage('animal-detail');
            }}
          />
        );
      case 'animal-detail':
        return <AnimalDetailPage animalId={selectedAnimalId} setActivePage={setActivePage} />;
      case 'diseases':
      case 'map':
        return (
          <DiseaseCenterPage
            setActivePage={setActivePage}
            setSelectedCaseId={(id) => {
              setSelectedCaseId(id);
              setActivePage('case-detail');
            }}
          />
        );
      case 'outbreaks':
        return <OutbreakMonitorPage />;
      case 'appointments':
        return <AppointmentsPage />;
      case 'treatments':
        return <TreatmentsPage />;
      case 'vaccinations':
        return <VaccinationsPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return (
          <DashboardPage
            setActivePage={setActivePage}
            setSelectedCaseId={(id) => {
              setSelectedCaseId(id);
              setActivePage('case-detail');
            }}
          />
        );
    }
  };

  return (
    <div className={`min-h-screen bg-[#f8faf9] font-sans antialiased text-slate-800 flex flex-col ${isEnteringWorkspace ? 'workspace-transition-active' : ''}`}>
      {isEnteringWorkspace && <LoginPage isTransitioning onLoginSuccess={handleLoginSuccess} />}

      <div className="workspace-dashboard-shell">
        <OfflineSyncBar />
        <TopBar activePage={activePage} setActivePage={setActivePage} />

        <div className="flex-1 flex">
          <Sidebar activePage={activePage} setActivePage={setActivePage} />

          <main
            className="interactive-workspace flex-1 p-4 sm:p-6 lg:p-9 max-w-[90rem] mx-auto w-full pb-20 lg:pb-12"
            onPointerMove={handleWorkspacePointerMove}
          >
            <div className="page-motion-root min-w-0" data-active-page={activePage}>{renderMainContent()}</div>
          </main>
        </div>

        <MobileNavigation activePage={activePage} setActivePage={setActivePage} />
        <ToastContainer />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <OfflineProvider>
          <AppContent />
        </OfflineProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
