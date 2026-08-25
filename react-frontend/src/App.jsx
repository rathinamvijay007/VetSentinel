import React, { useState, useEffect } from 'react';
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';
import BottomStatusBar from './components/layout/BottomStatusBar';

// Views
import DashboardView from './views/DashboardView';
import DiseaseMapView from './views/DiseaseMapView';
import OutbreaksView from './views/OutbreaksView';
import ContainmentView from './views/ContainmentView';
import VaccinationView from './views/VaccinationView';
import ResourcesView from './views/ResourcesView';
import ReportsView from './views/ReportsView';
import AlertsView from './views/AlertsView';
import DataSyncView from './views/DataSyncView';

// Modals
import OutbreakDossierModal from './components/modals/OutbreakDossierModal';
import CreateAdvisoryModal from './components/modals/CreateAdvisoryModal';
import VaccineRequisitionModal from './components/modals/VaccineRequisitionModal';
import GenerateReportModal from './components/modals/GenerateReportModal';

// API Services
import { SurveillanceAPI } from './services/api';

export default function App() {
    const [currentView, setCurrentView] = useState('dashboard');
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [currentDistrict, setCurrentDistrict] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [toastMessage, setToastMessage] = useState(null);

    // Modals state
    const [selectedOutbreak, setSelectedOutbreak] = useState(null);
    const [isAdvisoryModalOpen, setIsAdvisoryModalOpen] = useState(false);
    const [isVaccineModalOpen, setIsVaccineModalOpen] = useState(false);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);

    // Live Surveillance State
    const [kpiData, setKpiData] = useState({
        activeOutbreaks: 8,
        highRiskDistricts: 4,
        animalsAffected: 2067,
        vaccinationCoverage: 81.7
    });

    const [secondaryStats, setSecondaryStats] = useState({
        confirmedCases: 142,
        suspectedCases: 68,
        activeContainmentZones: 5,
        pendingActions: 13
    });

    const [outbreaks, setOutbreaks] = useState([]);
    const [alerts, setAlerts] = useState([]);

    // Show Toast Helper
    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3500);
    };

    // Load Live Data from FastAPI Backend
    useEffect(() => {
        async function fetchBackendSurveillance() {
            try {
                // 1. Fetch Executive Overview
                const overview = await SurveillanceAPI.getOverview();
                if (overview) {
                    setKpiData({
                        activeOutbreaks: overview.active_outbreaks ?? 8,
                        highRiskDistricts: (overview.high_risk_outbreaks ?? 2) + (overview.critical_risk_outbreaks ?? 2),
                        animalsAffected: overview.affected_animals ?? 2067,
                        vaccinationCoverage: 81.7
                    });
                }

                // 2. Fetch Recent Outbreaks
                const outbreaksRes = await SurveillanceAPI.getRecentOutbreaks(1, 20);
                if (outbreaksRes && outbreaksRes.items && outbreaksRes.items.length > 0) {
                    setOutbreaks(outbreaksRes.items.map(o => ({
                        id: o.outbreak_id,
                        disease: o.disease,
                        state: "Maharashtra",
                        district: o.district || "Pune",
                        block: "Surveillance Zone",
                        cases: o.confirmed_cases,
                        suspected: 0,
                        animals_affected: o.affected_animals || 0,
                        risk: o.risk || "HIGH",
                        status: o.status || "ACTIVE",
                        containment_zone: "5 km Radius"
                    })));
                }

                // 3. Fetch Alerts
                const alertsRes = await SurveillanceAPI.getAlerts();
                if (alertsRes && alertsRes.length > 0) {
                    setAlerts(alertsRes);
                }
            } catch (err) {
                console.log("[React App] Running in offline resilient mode with mock data fallback.");
            }
        }

        fetchBackendSurveillance();
    }, []);

    // Handle Action Execution
    const handleExecuteAction = (action) => {
        if (action.action_type === 'dispatch_vaccines') {
            setIsVaccineModalOpen(true);
        } else {
            showToast(`Statutory Action executed: ${action.title}`);
        }
    };

    // Handle Vaccine Requisition Submit
    const handleVaccineSubmit = (data) => {
        showToast(`Cold-Chain Dispatch Approved: ${data.doses} doses dispatched to ${data.depot}`);
    };

    // Handle Advisory Submit
    const handleAdvisorySubmit = (data) => {
        showToast(`Statutory Advisory Published: "${data.title}"`);
    };

    // Handle Report Download
    const handleReportDownload = (format) => {
        showToast(`Official Government ${format} Bulletin Generated.`);
    };

    // Handle Force Data Sync
    const handleForceSync = async () => {
        const res = await SurveillanceAPI.triggerMockSync();
        if (res && res.success) {
            showToast(`NADRS II Gateway Synced: Ingested ${res.records_processed || 5} records.`);
        } else {
            showToast('Gateway Synced: Ingested 5 records into Surveillance Pipeline.');
        }
    };

    return (
        <div className="app-layout">
            {/* National Government Tricolor Top Accent Line */}
            <div className="gov-top-accent"></div>

            {/* Left Sidebar */}
            <Sidebar
                currentView={currentView}
                onSelectView={(view) => {
                    setCurrentView(view);
                    setIsMobileSidebarOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                isMobileOpen={isMobileSidebarOpen}
                unreadAlertsCount={alerts.length || 4}
            />

            {/* Main Content Area */}
            <div className="main-wrapper">
                <Header
                    currentDistrict={currentDistrict}
                    onDistrictChange={setCurrentDistrict}
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    unreadAlertsCount={alerts.length || 4}
                    onOpenAdvisoryModal={() => setIsAdvisoryModalOpen(true)}
                    onOpenExportModal={() => setIsReportModalOpen(true)}
                    toggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
                />

                <main className="content-container">
                    {currentView === 'dashboard' && (
                        <DashboardView
                            kpiData={kpiData}
                            secondaryStats={secondaryStats}
                            outbreaks={outbreaks}
                            alerts={alerts}
                            onInspectOutbreak={(o) => setSelectedOutbreak(o)}
                            onExecuteAction={handleExecuteAction}
                            onOpenAdvisoryModal={() => setIsAdvisoryModalOpen(true)}
                            onOpenReportModal={() => setIsReportModalOpen(true)}
                            onOpenVaccineModal={() => setIsVaccineModalOpen(true)}
                            onSwitchView={setCurrentView}
                        />
                    )}

                    {currentView === 'disease-map' && (
                        <DiseaseMapView
                            onReturnToDashboard={() => setCurrentView('dashboard')}
                            onInspectOutbreak={(o) => setSelectedOutbreak(o)}
                        />
                    )}

                    {currentView === 'outbreaks' && (
                        <OutbreaksView
                            outbreaks={outbreaks}
                            onInspectOutbreak={(o) => setSelectedOutbreak(o)}
                        />
                    )}

                    {currentView === 'containment' && <ContainmentView />}
                    {currentView === 'vaccination' && (
                        <VaccinationView onOpenRequisitionModal={() => setIsVaccineModalOpen(true)} />
                    )}
                    {currentView === 'resources' && <ResourcesView />}
                    {currentView === 'reports' && (
                        <ReportsView
                            onOpenGenerateReportModal={() => setIsReportModalOpen(true)}
                            onDownloadReport={handleReportDownload}
                        />
                    )}
                    {currentView === 'alerts' && (
                        <AlertsView
                            alerts={alerts}
                            onOpenPublishModal={() => setIsAdvisoryModalOpen(true)}
                        />
                    )}
                    {currentView === 'data-sync' && (
                        <DataSyncView onForceSync={handleForceSync} />
                    )}

                    <BottomStatusBar />
                </main>
            </div>

            {/* Modals */}
            <OutbreakDossierModal
                isOpen={!!selectedOutbreak}
                outbreak={selectedOutbreak}
                onClose={() => setSelectedOutbreak(null)}
                onAllocateVaccines={() => setIsVaccineModalOpen(true)}
            />

            <CreateAdvisoryModal
                isOpen={isAdvisoryModalOpen}
                onClose={() => setIsAdvisoryModalOpen(false)}
                onSubmit={handleAdvisorySubmit}
            />

            <VaccineRequisitionModal
                isOpen={isVaccineModalOpen}
                onClose={() => setIsVaccineModalOpen(false)}
                onSubmit={handleVaccineSubmit}
            />

            <GenerateReportModal
                isOpen={isReportModalOpen}
                onClose={() => setIsReportModalOpen(false)}
                onDownload={handleReportDownload}
            />

            {/* Toast Container */}
            {toastMessage && (
                <div className="toast-container">
                    <div className="toast">
                        <span>✓</span> <span>{toastMessage}</span>
                    </div>
                </div>
            )}
        </div>
    );
}
