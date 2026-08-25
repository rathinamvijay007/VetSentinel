import React from 'react';

export default function DataSyncView({ onForceSync }) {
    const gateways = [
        { name: "National Animal Disease Referral System (NADRS II)", status: "SYNCHRONIZED", last_sync: "2 mins ago" },
        { name: "Information Network for Animal Productivity & Health (INAPH)", status: "SYNCHRONIZED", last_sync: "5 mins ago" },
        { name: "Laboratory Information Management System (LIMS Labs)", status: "ONLINE", last_sync: "12 mins ago" }
    ];

    return (
        <section className="view-section active">
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>Government Telemetry &amp; National Gateway Integration</h1>
                    <p>Telemetry integration with National Animal Disease Referral System (NADRS II), INAPH, and State Diagnostic Labs.</p>
                </div>
            </div>

            <div className="card-panel">
                <div className="card-panel-header">
                    <div>
                        <h3>Central Data Gateway Status</h3>
                        <p style={{ fontSize: '12px', color: '#64748b' }}>Primary Node: NIC-DAHD-MH-07 • Active Gateway: LIVE</p>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={onForceSync}>
                        🔄 Trigger M11 Ingestion Sync
                    </button>
                </div>
                <div className="card-panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
                    <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>Central Node</div>
                        <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>NIC-DAHD-MH-07</div>
                        <div style={{ fontSize: '11px', color: 'var(--gov-green)', marginTop: '4px' }}>● 100% Uptime</div>
                    </div>
                    {gateways.map((g, i) => (
                        <div key={i} style={{ background: '#f8fafc', padding: '12px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                            <div style={{ fontSize: '11px', color: '#64748b' }}>{g.name}</div>
                            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--gov-green-dark)', marginTop: '4px' }}>{g.status}</div>
                            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Last Sync: {g.last_sync}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
