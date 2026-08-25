import React from 'react';

export default function ResponseProgress({ benchmarks }) {
    const defaultBenchmarks = [
        { label: "5km Ring Vaccination Progress", percentage: 81, status: "18,450 / 22,580 doses administered" },
        { label: "Transit Checkpost Sanitization", percentage: 95, status: "19 of 20 border checkposts operational" },
        { label: "Vector Fogging & Biosecurity", percentage: 68, status: "34 / 50 high-risk villages sanitized" },
        { label: "RT-PCR Confirmatory Processing", percentage: 76, status: "128 of 168 field samples analyzed" }
    ];

    const items = benchmarks || defaultBenchmarks;

    return (
        <div className="card-panel">
            <div className="card-panel-header">
                <div className="panel-title-group">
                    <h2>Government Response Status</h2>
                    <p>Field deployment & ring containment benchmarks</p>
                </div>
            </div>
            <div className="card-panel-body">
                <div className="response-status-list">
                    {items.map((s, idx) => (
                        <div key={idx} className="status-progress-item">
                            <div className="status-progress-labels">
                                <span className="status-progress-name">{s.label}</span>
                                <span className="status-progress-pct">{s.percentage}%</span>
                            </div>
                            <div className="gov-progress-track">
                                <div className="gov-progress-fill" style={{ width: `${s.percentage}%` }}></div>
                            </div>
                            <div className="status-sub-note">{s.status}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
