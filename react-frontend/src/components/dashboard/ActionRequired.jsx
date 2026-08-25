import React from 'react';

export default function ActionRequired({ actions, onExecuteAction }) {
    const defaultActions = [
        {
            id: "ACT-01",
            title: "LSD Ring Vaccination Gap in Baramati Block (Pune)",
            description: "Surveillance reports 450 dairy cattle within 3km of primary cluster un-inoculated. Goat Pox vaccine buffer required.",
            badge: "CRITICAL DIRECTIVE",
            severity: "critical",
            button_text: "Dispatch Cold Chain Vaccines",
            action_type: "dispatch_vaccines"
        },
        {
            id: "ACT-02",
            title: "Quarantine Checkpoint Enforcement in Sangamner Corridor",
            description: "Ahmednagar border transit checkpost requires reinforcement after 3 FMD suspected buffaloes intercepted.",
            badge: "BORDER QUARANTINE",
            severity: "warning",
            button_text: "Deploy Police Checkpost",
            action_type: "deploy_checkpost"
        },
        {
            id: "ACT-03",
            title: "RT-PCR Confirmatory Lab Backlog in Central Diagnostic Lab",
            description: "34 sample batches from Satara pending genomic typing. Expedited processing directive required.",
            badge: "LAB DIAGNOSTICS",
            severity: "attention",
            button_text: "Expedite Lab Pipeline",
            action_type: "expedite_lab"
        },
        {
            id: "ACT-04",
            title: "Bi-Weekly State Surveillance Bulletin Due for Submission",
            description: "DAHD Central Ministry submission window closes in 6 hours. Finalize epidemiological metrics.",
            badge: "STATUTORY REPORT",
            severity: "attention",
            button_text: "Review & Sign Bulletin",
            action_type: "sign_bulletin"
        }
    ];

    const actionList = actions && actions.length > 0 ? actions : defaultActions;

    return (
        <div className="action-required-container">
            <div className="action-header-bar">
                <div className="action-title-group">
                    <h2>Action Required</h2>
                    <span className="urgent-badge-count">{actionList.filter(a => !a.is_completed).length} Urgent Directives</span>
                </div>
                <span style={{ fontSize: '11px', fontWeight: 600, color: '#7f1d1d' }}>State Command Escalation Active</span>
            </div>
            <div className="action-items-list" id="actionRequiredItemsContainer">
                {actionList.map((act) => (
                    <div key={act.id} className="action-item-row" style={{ opacity: act.is_completed ? 0.5 : 1 }}>
                        <div className="action-item-left">
                            <div className={`action-severity-bullet ${act.severity}`}></div>
                            <div>
                                <div className="action-item-headline">
                                    <span>{act.title}</span>
                                    <span className={`badge badge-${act.severity === 'critical' ? 'critical' : act.severity === 'warning' ? 'warning' : 'attention'}`} style={{ fontSize: '9px' }}>
                                        {act.badge}
                                    </span>
                                </div>
                                <div className="action-item-desc">{act.description}</div>
                            </div>
                        </div>
                        <button
                            className={`btn ${act.severity === 'critical' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                            disabled={act.is_completed}
                            onClick={() => onExecuteAction && onExecuteAction(act)}
                        >
                            {act.is_completed ? '✓ Completed' : `${act.button_text} →`}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
