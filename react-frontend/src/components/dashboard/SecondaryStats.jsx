import React from 'react';

export default function SecondaryStats({ stats }) {
    const data = stats || {
        confirmedCases: 142,
        suspectedCases: 68,
        activeContainmentZones: 5,
        pendingActions: 13
    };

    return (
        <div className="secondary-stats-bar">
            <div className="sec-stat-item">
                <div className="sec-stat-icon" style={{ background: '#fee2e2', color: '#dc2626' }}>🔴</div>
                <div className="sec-stat-content">
                    <span className="sec-stat-label">Confirmed Cases</span>
                    <span className="sec-stat-value" style={{ color: 'var(--risk-critical)' }}>{data.confirmedCases}</span>
                </div>
            </div>

            <div className="sec-stat-item">
                <div className="sec-stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>🟡</div>
                <div className="sec-stat-content">
                    <span className="sec-stat-label">Suspected Cases</span>
                    <span className="sec-stat-value" style={{ color: 'var(--risk-attention)' }}>{data.suspectedCases}</span>
                </div>
            </div>

            <div className="sec-stat-item">
                <div className="sec-stat-icon" style={{ background: '#dbeafe', color: '#0284c7' }}>🛡️</div>
                <div className="sec-stat-content">
                    <span className="sec-stat-label">Active Containment Rings</span>
                    <span className="sec-stat-value" style={{ color: 'var(--info-blue)' }}>{data.activeContainmentZones}</span>
                </div>
            </div>

            <div className="sec-stat-item">
                <div className="sec-stat-icon" style={{ background: '#f1f5f9', color: '#475569' }}>📋</div>
                <div className="sec-stat-content">
                    <span className="sec-stat-label">Pending Directives</span>
                    <span className="sec-stat-value" style={{ color: 'var(--text-primary)' }}>{data.pendingActions}</span>
                </div>
            </div>
        </div>
    );
}
