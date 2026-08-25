import React from 'react';

export default function VaccinationView({ onOpenRequisitionModal }) {
    const drives = [
        { id: "VAC-PUN-01", disease: "LSD Ring Immunization", district: "Pune (Baramati)", completed_doses: 8450, target_doses: 10000, status: "IN PROGRESS", cold_chain_temp: "3.8°C (Optimal)" },
        { id: "VAC-AHM-02", disease: "FMD Emergency Booster", district: "Ahmednagar (Sangamner)", completed_doses: 5200, target_doses: 6500, status: "IN PROGRESS", cold_chain_temp: "4.1°C (Optimal)" },
        { id: "VAC-SAT-03", disease: "LSD Homologous Goat Pox Drive", district: "Satara (Karad)", completed_doses: 4800, target_doses: 6080, status: "IN PROGRESS", cold_chain_temp: "3.5°C (Optimal)" }
    ];

    return (
        <section className="view-section active">
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>Ring Immunization &amp; Cold Chain Telemetry</h1>
                    <p>Track field inoculation drives, cold storage telemetry (2°C - 8°C), and target population milestones.</p>
                </div>
                <div className="page-heading-actions">
                    <button className="btn btn-primary btn-sm" onClick={onOpenRequisitionModal}>
                        + New Vaccine Batch Requisition
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {drives.map((v) => {
                    const pct = Math.round((v.completed_doses / v.target_doses) * 100);
                    return (
                        <div key={v.id} className="card-panel">
                            <div className="card-panel-header">
                                <div>
                                    <strong>{v.id}</strong> — {v.disease} ({v.district})
                                </div>
                                <span className="badge badge-controlled">{v.status}</span>
                            </div>
                            <div className="card-panel-body">
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                    <span>Progress: <strong>{v.completed_doses.toLocaleString()} / {v.target_doses.toLocaleString()} doses</strong></span>
                                    <strong style={{ color: 'var(--gov-green-dark)' }}>{pct}%</strong>
                                </div>
                                <div className="gov-progress-track">
                                    <div className="gov-progress-fill" style={{ width: `${pct}%` }}></div>
                                </div>
                                <div style={{ marginTop: '8px', fontSize: '11px', color: '#0284c7' }}>
                                    🌡 Cold Chain Sensor Status: {v.cold_chain_temp}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
