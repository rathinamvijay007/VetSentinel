import React from 'react';

export default function OutbreaksView({ outbreaks, onInspectOutbreak }) {
    const list = outbreaks && outbreaks.length > 0 ? outbreaks : [
        { id: "OB-021", disease: "Lumpy Skin Disease", district: "Pune", block: "Baramati", cases: 23, animals_affected: 421, risk: "HIGH", containment_zone: "5 km Ring", status: "ACTIVE" },
        { id: "OB-022", disease: "Foot & Mouth Disease", district: "Ahmednagar", block: "Sangamner", cases: 18, animals_affected: 310, risk: "HIGH", containment_zone: "5 km Ring", status: "ACTIVE" },
        { id: "OB-023", disease: "Lumpy Skin Disease", district: "Satara", block: "Karad", cases: 14, animals_affected: 265, risk: "HIGH", containment_zone: "5 km Ring", status: "ACTIVE" },
        { id: "OB-024", disease: "Anthrax Surveillance", district: "Solapur", block: "Pandharpur", cases: 6, animals_affected: 95, risk: "MEDIUM", containment_zone: "3 km Ring", status: "ACTIVE" },
        { id: "OB-025", disease: "Brucellosis Dairy Cluster", district: "Kolhapur", block: "Shirol", cases: 9, animals_affected: 180, risk: "MEDIUM", containment_zone: "Controlled", status: "CONTROLLED" }
    ];

    return (
        <section className="view-section active">
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>Livestock Epidemiological Outbreaks Registry</h1>
                    <p>Comprehensive register of active, contained, and resolved livestock epidemiological events.</p>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {list.map((o) => (
                    <div
                        key={o.id}
                        className="card-panel"
                        style={{ cursor: 'pointer' }}
                        onClick={() => onInspectOutbreak && onInspectOutbreak(o)}
                    >
                        <div className="card-panel-header">
                            <div>
                                <span className="outbreak-id-badge">{o.id}</span>{' '}
                                <strong>{o.disease}</strong> — {o.district} ({o.block})
                            </div>
                            <span className={`badge badge-${o.risk === 'HIGH' || o.risk === 'CRITICAL' ? 'critical' : o.risk === 'MEDIUM' ? 'warning' : 'attention'}`}>
                                {o.risk} RISK
                            </span>
                        </div>
                        <div className="card-panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', fontSize: '12px' }}>
                            <div>Confirmed Cases: <strong>{o.cases}</strong></div>
                            <div>Animals Affected: <strong>{o.animals_affected || o.animalsAffected || 0}</strong></div>
                            <div>Containment: <strong>{o.containment_zone || '5 km Radius'}</strong></div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
