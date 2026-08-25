import React from 'react';

export default function ContainmentView() {
    const zones = [
        { zone_id: "CZ-01-PUN", district: "Pune", disease: "Lumpy Skin Disease", status: "STRICT CONTAINMENT", infected_radius: "1 km (Red Zone)", surveillance_radius: "5 km (Orange Zone)", buffer_radius: "10 km (Green Buffer)", checkposts: "4 Active Barricades" },
        { zone_id: "CZ-02-AHM", district: "Ahmednagar", disease: "Foot & Mouth Disease", status: "STRICT CONTAINMENT", infected_radius: "1 km (Red Zone)", surveillance_radius: "5 km (Orange Zone)", buffer_radius: "10 km (Green Buffer)", checkposts: "3 Active Barricades" },
        { zone_id: "CZ-03-SAT", district: "Satara", disease: "Lumpy Skin Disease", status: "RING VACCINATION ACTIVE", infected_radius: "1 km (Red Zone)", surveillance_radius: "5 km (Orange Zone)", buffer_radius: "10 km (Green Buffer)", checkposts: "2 Active Barricades" },
        { zone_id: "CZ-04-SOL", district: "Solapur", disease: "Anthrax Surveillance", status: "ACTIVE MONITORING", infected_radius: "0.5 km (Strict)", surveillance_radius: "3 km (Surveillance)", buffer_radius: "5 km (Buffer)", checkposts: "1 Static Post" }
    ];

    return (
        <section className="view-section active">
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>Ring Containment &amp; Bio-Security Perimeter Manager</h1>
                    <p>Monitor 1km infected zones, 5km surveillance rings, check-post barricades, and livestock transit bans.</p>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {zones.map((z) => (
                    <div key={z.zone_id} className="card-panel">
                        <div className="card-panel-header">
                            <div>
                                <h3>{z.zone_id} — {z.district} District</h3>
                                <p style={{ fontSize: '12px', color: '#64748b' }}>Primary Etiology: {z.disease}</p>
                            </div>
                            <span className="badge badge-critical">{z.status}</span>
                        </div>
                        <div className="card-panel-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                            <div style={{ background: '#fef2f2', padding: '10px', borderRadius: '6px', border: '1px solid #fee2e2' }}>
                                <strong style={{ color: '#dc2626' }}>🔴 Infected Zone:</strong>
                                <div style={{ fontSize: '12px', marginTop: '4px' }}>{z.infected_radius}</div>
                            </div>
                            <div style={{ background: '#fff7ed', padding: '10px', borderRadius: '6px', border: '1px solid #ffedd5' }}>
                                <strong style={{ color: '#ea580c' }}>🟠 Surveillance Zone:</strong>
                                <div style={{ fontSize: '12px', marginTop: '4px' }}>{z.surveillance_radius}</div>
                            </div>
                            <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '6px', border: '1px solid #dcfce7' }}>
                                <strong style={{ color: '#16a34a' }}>🟢 Buffer Zone:</strong>
                                <div style={{ fontSize: '12px', marginTop: '4px' }}>{z.buffer_radius}</div>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                                <strong style={{ color: '#0284c7' }}>🛡️ Transit Checkposts:</strong>
                                <div style={{ fontSize: '12px', marginTop: '4px' }}>{z.checkposts}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
