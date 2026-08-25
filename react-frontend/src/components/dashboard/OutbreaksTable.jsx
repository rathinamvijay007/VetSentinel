import React, { useState } from 'react';

export default function OutbreaksTable({ outbreaks, onInspectOutbreak, onViewAll }) {
    const [filterText, setFilterText] = useState('');

    const defaultOutbreaks = [
        { id: "OB-021", disease: "Lumpy Skin Disease", state: "Maharashtra", district: "Pune", block: "Baramati", cases: 23, animals_affected: 421, risk: "HIGH", status: "ACTIVE" },
        { id: "OB-022", disease: "Foot & Mouth Disease", state: "Maharashtra", district: "Ahmednagar", block: "Sangamner", cases: 18, animals_affected: 310, risk: "HIGH", status: "ACTIVE" },
        { id: "OB-023", disease: "Lumpy Skin Disease", state: "Maharashtra", district: "Satara", block: "Karad", cases: 14, animals_affected: 265, risk: "HIGH", status: "ACTIVE" },
        { id: "OB-024", disease: "Anthrax Surveillance", state: "Maharashtra", district: "Solapur", block: "Pandharpur", cases: 6, animals_affected: 95, risk: "MEDIUM", status: "ACTIVE" },
        { id: "OB-025", disease: "Brucellosis Dairy Cluster", state: "Maharashtra", district: "Kolhapur", block: "Shirol", cases: 9, animals_affected: 180, risk: "MEDIUM", status: "CONTROLLED" }
    ];

    const data = (outbreaks && outbreaks.length > 0) ? outbreaks : defaultOutbreaks;

    const filtered = data.filter(o => {
        const query = filterText.toLowerCase();
        return (
            (o.disease && o.disease.toLowerCase().includes(query)) ||
            (o.district && o.district.toLowerCase().includes(query)) ||
            (o.id && o.id.toLowerCase().includes(query)) ||
            (o.block && o.block.toLowerCase().includes(query))
        );
    });

    return (
        <div className="card-panel">
            <div className="card-panel-header">
                <div className="panel-title-group">
                    <h2>Active Outbreaks</h2>
                    <p>Verified disease clusters requiring executive monitoring and resource allocation</p>
                </div>
                <div className="panel-actions" style={{ display: 'flex', gap: '10px' }}>
                    <input
                        type="text"
                        className="filter-select"
                        placeholder="Filter outbreaks..."
                        style={{ height: '32px', width: '180px' }}
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                    />
                    <button className="btn btn-secondary btn-sm" onClick={onViewAll}>
                        View All Outbreaks →
                    </button>
                </div>
            </div>
            <div className="card-panel-body" style={{ padding: 0 }}>
                <div className="data-table-wrapper">
                    <table className="gov-data-table">
                        <thead>
                            <tr>
                                <th>Outbreak ID</th>
                                <th>Disease</th>
                                <th>State</th>
                                <th>District / Block</th>
                                <th>Cases (Confirmed)</th>
                                <th>Animals Affected</th>
                                <th>Risk Level</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((o) => (
                                <tr key={o.id} onClick={() => onInspectOutbreak && onInspectOutbreak(o)}>
                                    <td><span className="outbreak-id-badge">{o.id}</span></td>
                                    <td className="disease-cell">{o.disease}</td>
                                    <td>{o.state || 'Maharashtra'}</td>
                                    <td><strong>{o.district}</strong> <span style={{ fontSize: '11px', color: '#64748b' }}>({o.block})</span></td>
                                    <td><strong style={{ color: 'var(--risk-critical)' }}>{o.cases}</strong></td>
                                    <td>{o.animals_affected || o.animalsAffected || 0}</td>
                                    <td>
                                        <span className={`badge badge-${o.risk === 'HIGH' || o.risk === 'CRITICAL' ? 'critical' : o.risk === 'MEDIUM' ? 'warning' : 'attention'}`}>
                                            {o.risk}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge badge-${o.status === 'ACTIVE' ? 'active' : 'controlled'}`}>
                                            {o.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-secondary btn-sm"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onInspectOutbreak && onInspectOutbreak(o);
                                            }}
                                        >
                                            Inspect
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
