import React from 'react';

export default function AlertsView({ alerts, onOpenPublishModal }) {
    const defaultAlerts = [
        {
            urgency: "CRITICAL",
            badge: "CRITICAL ORDER",
            title: "Mandatory Biosecurity & Cattle Movement Restrictions in Western Districts",
            english_text: "In exercise of powers under Section 6 of The Prevention and Control of Infectious and Contagious Diseases in Animals Act, 2009, all livestock transport and weekly markets within 10km of active clusters are restricted.",
            marathi_text: "पशुसंवर्धन विभागाच्या निर्देशानुसार सक्रिय संसर्ग क्षेत्रातील ५ किमी परिघात जनावरांची वाहतूक व जनावरांचे आठवडे बाजार तात्पुरते बंद ठेवण्याचे आदेश देण्यात येत आहेत."
        },
        {
            urgency: "WARNING",
            badge: "BORDER SURVEILLANCE",
            title: "Enhanced Disinfection Protocol at Interstate Transit Checkposts",
            english_text: "All commercial milk collection tankers and fodder transport vehicles entering Pune and Ahmednagar must undergo 4% sodium carbonate wheel wash.",
            marathi_text: "पुणे आणि अहमदनगर जिल्ह्यात प्रवेश करणाऱ्या सर्व चारा आणि दूध वाहनांचे ४% सोडियम कार्बोनेट द्रावणाने निर्जंतुकीकरण करणे बंधनकारक आहे."
        }
    ];

    const list = alerts && alerts.length > 0 ? alerts : defaultAlerts;

    return (
        <section className="view-section active">
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>Statutory Advisories &amp; Emergency Early Warning Broadcasts</h1>
                    <p>Executive orders, bilingual statutory advisories under Prevention &amp; Control of Infectious Diseases Act 2009.</p>
                </div>
                <div className="page-heading-actions">
                    <button className="btn btn-primary btn-sm" onClick={onOpenPublishModal}>
                        + Publish New Advisory
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {list.map((a, idx) => (
                    <div key={idx} className="card-panel">
                        <div className="card-panel-header">
                            <div>
                                <span className={`badge badge-${a.urgency === 'CRITICAL' ? 'critical' : 'warning'}`}>{a.badge || a.urgency}</span>
                                <strong style={{ marginLeft: '8px' }}>{a.title}</strong>
                            </div>
                            <span className="badge badge-controlled">STATUTORY ORDER</span>
                        </div>
                        <div className="card-panel-body">
                            <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '6px', fontSize: '12px', marginBottom: '8px' }}>
                                {a.english_text || a.message}
                            </div>
                            {a.marathi_text && (
                                <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '6px', fontSize: '12px', color: '#166534' }}>
                                    {a.marathi_text}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
