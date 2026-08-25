import React from 'react';

export default function RecentAlerts({ alerts, onAlertClick }) {
    const defaultAlerts = [
        {
            urgency: "CRITICAL",
            badge: "CRITICAL ALERT",
            title: "LSD Outbreak Confirmed in Baramati (Pune)",
            english_text: "8 acute cases in dairy crossbreds confirmed by RT-PCR. 5km ring vaccination dispatched.",
            published_at: "Today, 10:30 AM"
        },
        {
            urgency: "WARNING",
            badge: "BORDER WARNING",
            title: "FMD Cluster Identified in Sangamner Border",
            english_text: "Ahmednagar border transit checkposts reinforced with sodium carbonate spray units.",
            published_at: "Today, 09:15 AM"
        },
        {
            urgency: "RESOURCE",
            badge: "RESOURCE ALLOCATION",
            title: "Goat Pox Vaccine Buffer Stock Dispatched",
            english_text: "1,200 doses shipped via cold chain van to Satara District Polyclinic Depot.",
            published_at: "Today, 08:00 AM"
        }
    ];

    const list = alerts && alerts.length > 0 ? alerts : defaultAlerts;

    return (
        <div className="card-panel">
            <div className="card-panel-header">
                <div className="panel-title-group">
                    <h2>Recent Government Alerts</h2>
                    <p>Directives and telemetry warnings from field surveillance cells</p>
                </div>
            </div>
            <div className="card-panel-body" style={{ padding: '14px 18px' }}>
                <div className="recent-alerts-feed">
                    {list.map((a, idx) => (
                        <div
                            key={idx}
                            className={`alert-feed-card ${a.urgency ? a.urgency.toLowerCase() : 'information'}`}
                            onClick={() => onAlertClick && onAlertClick(a)}
                            style={{ cursor: 'pointer' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span className={`badge badge-${a.urgency === 'CRITICAL' ? 'critical' : a.urgency === 'WARNING' ? 'warning' : 'attention'}`}>
                                    {a.badge || a.urgency}
                                </span>
                                <span style={{ fontSize: '10px', color: '#64748b' }}>
                                    {a.published_at ? (typeof a.published_at === 'string' && a.published_at.length > 10 ? a.published_at.slice(0, 10) : a.published_at) : 'Today'}
                                </span>
                            </div>
                            <div className="alert-title" style={{ marginTop: '2px' }}>{a.title}</div>
                            <div className="alert-snippet">{a.english_text ? a.english_text.slice(0, 110) + '...' : (a.message || '')}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
