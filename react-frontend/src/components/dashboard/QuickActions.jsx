import React from 'react';

export default function QuickActions({
    onViewMap,
    onManageOutbreaks,
    onPlanVaccination,
    onManageResources,
    onCreateAdvisory,
    onGenerateReport
}) {
    return (
        <div className="card-panel" style={{ justifyContent: 'space-between' }}>
            <div className="card-panel-header">
                <div className="panel-title-group">
                    <h3>Surveillance Quick Actions</h3>
                    <p>Standard operating procedure shortcuts</p>
                </div>
            </div>
            <div className="card-panel-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', padding: '18px' }}>
                <button className="btn-quick" onClick={onViewMap}>
                    <svg viewBox="0 0 24 24"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon></svg>
                    View Disease Map
                </button>
                <button className="btn-quick" onClick={onManageOutbreaks}>
                    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    Manage Outbreaks
                </button>
                <button className="btn-quick" onClick={onPlanVaccination}>
                    <svg viewBox="0 0 24 24"><path d="m18 2 4 4-2 2-4-4 2-2Z"></path><path d="m14 6-9.5 9.5a2.12 2.12 0 1 0 3 3L17 9"></path></svg>
                    Plan Vaccination
                </button>
                <button className="btn-quick" onClick={onManageResources}>
                    <svg viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
                    Manage Resources
                </button>
                <button className="btn-quick" onClick={onCreateAdvisory}>
                    <svg viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path></svg>
                    Create Advisory
                </button>
                <button className="btn-quick" onClick={onGenerateReport}>
                    <svg viewBox="0 0 24 24"><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    Generate Report
                </button>
            </div>
        </div>
    );
}
