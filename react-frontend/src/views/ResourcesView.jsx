import React from 'react';

export default function ResourcesView() {
    const vaccineStocks = [
        { name: "LSD Goat Pox Heterologous Vaccine", stock: 14500, status: "SUFFICIENT BUFFER" },
        { name: "FMD Oil Adjuvant Inactivated Vaccine", stock: 22000, status: "OPTIMAL STOCK" },
        { name: "Anthrax Spore Vaccine (Live)", stock: 8500, status: "ADEQUATE" },
        { name: "PPR Sungri 96 Vaccine", stock: 12000, status: "OPTIMAL STOCK" }
    ];

    const personnel = [
        { role: "Veterinary Assistant Surgeons (VAS)", deployed: 48, total: 60 },
        { role: "Livestock Inspectors (LI) / Paravets", deployed: 110, total: 130 },
        { role: "Mobile Surveillance & Diagnostic Vans", deployed: 14, total: 16 },
        { role: "Disinfection & Fogging Squads", deployed: 28, total: 32 }
    ];

    return (
        <section className="view-section active">
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>State Veterinary Logistics &amp; Personnel Deployment</h1>
                    <p>Real-time depot stock of vaccines, RT-PCR kits, mobile diagnostic units, and veterinary officers roster.</p>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="card-panel">
                    <div className="card-panel-header">
                        <h3>Vaccine Cold Storage Depots</h3>
                    </div>
                    <div className="card-panel-body" style={{ padding: 0 }}>
                        <table className="gov-data-table">
                            <thead>
                                <tr>
                                    <th>Vaccine Formulation</th>
                                    <th>Stock Level</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {vaccineStocks.map((v, i) => (
                                    <tr key={i}>
                                        <td>{v.name}</td>
                                        <td><strong>{v.stock.toLocaleString()}</strong> doses</td>
                                        <td><span className="badge badge-controlled">{v.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="card-panel">
                    <div className="card-panel-header">
                        <h3>Veterinary Squads &amp; Mobile Units</h3>
                    </div>
                    <div className="card-panel-body" style={{ padding: 0 }}>
                        <table className="gov-data-table">
                            <thead>
                                <tr>
                                    <th>Personnel Cadre</th>
                                    <th>Field Deployed / Sanctioned</th>
                                </tr>
                            </thead>
                            <tbody>
                                {personnel.map((p, i) => (
                                    <tr key={i}>
                                        <td>{p.role}</td>
                                        <td><strong>{p.deployed} / {p.total}</strong> active units</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>
    );
}
