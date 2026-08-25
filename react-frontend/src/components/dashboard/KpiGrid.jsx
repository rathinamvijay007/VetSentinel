import React from 'react';

export default function KpiGrid({ kpiData }) {
    const kpis = kpiData || {
        activeOutbreaks: 8,
        highRiskDistricts: 4,
        animalsAffected: 2067,
        vaccinationCoverage: 81.7
    };

    return (
        <div className="kpi-cards-grid">
            {/* Card 1: Active Outbreaks */}
            <div className="kpi-card card-critical" id="kpiActiveOutbreaks">
                <div className="kpi-card-header">
                    <span className="kpi-title">Active Outbreaks</span>
                    <div className="kpi-icon-badge" aria-hidden="true" style={{ background: '#fef2f2', color: '#dc2626', borderColor: '#fecaca' }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                    </div>
                </div>
                <div className="kpi-card-body">
                    <span className="kpi-number">{kpis.activeOutbreaks}</span>
                    <span className="kpi-unit">clusters</span>
                </div>
                <div className="kpi-card-footer">
                    <span>3 in strict containment</span>
                    <span className="kpi-trend trend-up">▲ +2 this week</span>
                </div>
            </div>

            {/* Card 2: High-Risk Districts */}
            <div className="kpi-card card-warning" id="kpiHighRiskDistricts">
                <div className="kpi-card-header">
                    <span className="kpi-title">High-Risk Districts</span>
                    <div className="kpi-icon-badge" aria-hidden="true" style={{ background: '#fff7ed', color: '#ea580c', borderColor: '#fed7aa' }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2">
                            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
                            <polyline points="2 17 12 22 22 17"></polyline>
                            <polyline points="2 12 12 17 22 12"></polyline>
                        </svg>
                    </div>
                </div>
                <div className="kpi-card-body">
                    <span className="kpi-number">{kpis.highRiskDistricts}</span>
                    <span className="kpi-unit">zones</span>
                </div>
                <div className="kpi-card-footer">
                    <span>Pune, Ahmednagar, Satara, Solapur</span>
                    <span className="kpi-trend trend-neutral">■ Stable</span>
                </div>
            </div>

            {/* Card 3: Animals Affected */}
            <div className="kpi-card card-attention" id="kpiAnimalsAffected">
                <div className="kpi-card-header">
                    <span className="kpi-title">Animals Affected</span>
                    <div className="kpi-icon-badge" aria-hidden="true" style={{ background: '#fefce8', color: '#d97706', borderColor: '#fef08a' }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                    </div>
                </div>
                <div className="kpi-card-body">
                    <span className="kpi-number">{kpis.animalsAffected.toLocaleString()}</span>
                    <span className="kpi-unit">heads</span>
                </div>
                <div className="kpi-card-footer">
                    <span>Cattle, Buffalo & Goats</span>
                    <span className="kpi-trend trend-up">▲ +140 new</span>
                </div>
            </div>

            {/* Card 4: Vaccination Coverage */}
            <div className="kpi-card card-success" id="kpiVaccinationCoverage">
                <div className="kpi-card-header">
                    <span className="kpi-title">Vaccination Coverage</span>
                    <div className="kpi-icon-badge" aria-hidden="true" style={{ background: '#ecfdf5', color: '#059669', borderColor: '#a7f3d0' }}>
                        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2">
                            <path d="m18 2 4 4-2 2-4-4 2-2Z"></path>
                            <path d="m14 6-9.5 9.5a2.12 2.12 0 1 0 3 3L17 9"></path>
                            <path d="m2 22 5-5"></path>
                        </svg>
                    </div>
                </div>
                <div className="kpi-card-body">
                    <span className="kpi-number">{kpis.vaccinationCoverage}%</span>
                    <span className="kpi-unit">5km ring</span>
                </div>
                <div className="kpi-card-footer">
                    <span>18,450 / 22,580 target doses</span>
                    <span className="kpi-trend trend-down">▲ +4.2%</span>
                </div>
            </div>
        </div>
    );
}
