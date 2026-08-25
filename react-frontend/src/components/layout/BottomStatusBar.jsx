import React from 'react';

export default function BottomStatusBar() {
    return (
        <footer className="bottom-system-status-bar">
            <div className="bottom-status-left">
                <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--gov-green)' }}></span>
                <span>Govt. Surveillance Node active: DAHD-MH-PUNE-01 (Primary Cluster)</span>
            </div>
            <div className="bottom-status-right">
                <span>NADRS II: SYNCHRONIZED</span>
                <span>INAPH: 4 MINS AGO</span>
                <span>LIMS LABS: CONNECTED</span>
                <span>API LATENCY: 22ms</span>
            </div>
        </footer>
    );
}
