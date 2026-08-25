import React from 'react';
import KpiGrid from '../components/dashboard/KpiGrid';
import SecondaryStats from '../components/dashboard/SecondaryStats';
import ActionRequired from '../components/dashboard/ActionRequired';
import ResponseProgress from '../components/dashboard/ResponseProgress';
import RecentAlerts from '../components/dashboard/RecentAlerts';
import QuickActions from '../components/dashboard/QuickActions';
import OutbreaksTable from '../components/dashboard/OutbreaksTable';
import DiseaseMap from '../components/visualization/DiseaseMap';
import DiseaseTrendChart from '../components/visualization/DiseaseTrendChart';

export default function DashboardView({
    kpiData,
    secondaryStats,
    actionsRequired,
    responseBenchmarks,
    alerts,
    outbreaks,
    trendData,
    onInspectOutbreak,
    onExecuteAction,
    onOpenAdvisoryModal,
    onOpenReportModal,
    onOpenVaccineModal,
    onSwitchView
}) {
    return (
        <section className="view-section active">
            {/* Page Heading */}
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>Government Disease Surveillance Overview</h1>
                    <p>Monitor livestock health, disease outbreaks and government response activities across districts.</p>
                </div>
                <div className="page-heading-actions">
                    <button className="btn btn-secondary btn-sm" onClick={onOpenReportModal}>
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                        Export Bulletin
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={onOpenAdvisoryModal}>
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        Issue Advisory
                    </button>
                </div>
            </div>

            {/* 4 Large KPI Metric Cards */}
            <KpiGrid kpiData={kpiData} />

            {/* Secondary Statistics Bar */}
            <SecondaryStats stats={secondaryStats} />

            {/* Prominent Action Required Section */}
            <ActionRequired actions={actionsRequired} onExecuteAction={onExecuteAction} />

            {/* Live Disease Surveillance Map & Response Status (2-Col Grid) */}
            <div className="dashboard-main-grid">
                <div className="card-panel">
                    <div className="card-panel-header">
                        <div className="panel-title-group">
                            <h2>Live Disease Surveillance Map</h2>
                            <p>Geographic distribution of verified livestock disease cases across Maharashtra</p>
                        </div>
                        <div className="panel-actions">
                            <button className="btn btn-secondary btn-sm" onClick={() => onSwitchView('disease-map')}>
                                Expand GIS View ↗
                            </button>
                        </div>
                    </div>
                    <div className="card-panel-body" style={{ padding: 0 }}>
                        <DiseaseMap onInspectOutbreak={onInspectOutbreak} minHeight="420px" />
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <ResponseProgress benchmarks={responseBenchmarks} />
                    <RecentAlerts alerts={alerts} onAlertClick={() => onSwitchView('alerts')} />
                </div>
            </div>

            {/* Disease Trend Chart & Quick Actions (2-Col Grid) */}
            <div className="dashboard-main-grid">
                <DiseaseTrendChart trendData={trendData} />
                <QuickActions
                    onViewMap={() => onSwitchView('disease-map')}
                    onManageOutbreaks={() => onSwitchView('outbreaks')}
                    onPlanVaccination={onOpenVaccineModal}
                    onManageResources={() => onSwitchView('resources')}
                    onCreateAdvisory={onOpenAdvisoryModal}
                    onGenerateReport={onOpenReportModal}
                />
            </div>

            {/* Active Outbreaks Table */}
            <OutbreaksTable
                outbreaks={outbreaks}
                onInspectOutbreak={onInspectOutbreak}
                onViewAll={() => onSwitchView('outbreaks')}
            />
        </section>
    );
}
