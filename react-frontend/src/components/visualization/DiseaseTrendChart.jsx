import React from 'react';

export default function DiseaseTrendChart({ trendData }) {
    const defaultData = {
        labels: ["19 Aug", "20 Aug", "21 Aug", "22 Aug", "23 Aug", "24 Aug", "25 Aug"],
        confirmed: [12, 16, 19, 28, 20, 26, 23],
        suspected: [8, 10, 14, 18, 12, 15, 11],
        highRisk: [5, 6, 9, 14, 11, 15, 14]
    };

    const data = trendData || defaultData;

    return (
        <div className="card-panel">
            <div className="card-panel-header">
                <div className="panel-title-group">
                    <h2>Epidemiological Disease Trends</h2>
                    <p>Livestock disease cases reported over the last 7 days</p>
                </div>
                <div className="panel-actions">
                    <span className="badge badge-monitoring">Real-time RT-PCR Sync</span>
                </div>
            </div>
            <div className="card-panel-body">
                <div className="chart-legend-row">
                    <span className="chart-legend-item"><span className="chart-legend-line confirmed"></span> Confirmed</span>
                    <span className="chart-legend-item"><span className="chart-legend-line suspected"></span> Suspected</span>
                    <span className="chart-legend-item"><span className="chart-legend-line highrisk"></span> High-Risk</span>
                </div>

                <div className="chart-viewport-wrapper">
                    <svg className="chart-svg-container" viewBox="0 0 600 180" preserveAspectRatio="none">
                        <line x1="30" y1="30" x2="570" y2="30" stroke="#e2e8f0" strokeDasharray="3,3" />
                        <line x1="30" y1="80" x2="570" y2="80" stroke="#e2e8f0" strokeDasharray="3,3" />
                        <line x1="30" y1="130" x2="570" y2="130" stroke="#e2e8f0" strokeDasharray="3,3" />

                        {/* Confirmed Cases Polyline */}
                        <polyline fill="none" stroke="#0284c7" strokeWidth="2.5" points="30,120 120,100 210,80 300,45 390,85 480,50 570,75" />
                        {/* Suspected Cases Polyline */}
                        <polyline fill="none" stroke="#f59e0b" strokeWidth="2" points="30,140 120,125 210,105 300,90 390,115 480,110 570,130" />
                        {/* High-Risk Cases Polyline */}
                        <polyline fill="none" stroke="#dc2626" strokeWidth="2" strokeDasharray="4,3" points="30,155 120,145 210,130 300,110 390,125 480,105 570,115" />
                    </svg>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#64748b', marginTop: '6px', padding: '0 10px' }}>
                        {data.labels.map((l, i) => (
                            <span key={i}>{l}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
