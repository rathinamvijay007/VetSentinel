import React, { useState } from 'react';

export default function GenerateReportModal({ isOpen, onClose, onDownload }) {
    const [period, setPeriod] = useState("Current Epidemiological Week (Week 34 - Aug 2026)");
    const [districts, setDistricts] = useState("All Western & Central Districts (Pune, Ahmednagar, Satara, Solapur, Kolhapur)");

    if (!isOpen) return null;

    return (
        <div className="modal-overlay active" role="dialog" aria-modal="true">
            <div className="modal-dialog">
                <div className="modal-header">
                    <div className="modal-title">Generate Government Disease Surveillance Bulletin</div>
                    <button className="modal-close-btn" onClick={onClose} aria-label="Close dialog">✕</button>
                </div>
                <div className="modal-body">
                    <div className="form-group">
                        <label className="form-label">Reporting Period</label>
                        <select
                            className="form-select"
                            value={period}
                            onChange={(e) => setPeriod(e.target.value)}
                        >
                            <option>Current Epidemiological Week (Week 34 - Aug 2026)</option>
                            <option>Monthly Surveillance Summary (August 2026)</option>
                            <option>Custom Surveillance Range</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Included Districts</label>
                        <input
                            type="text"
                            className="form-input"
                            value={districts}
                            onChange={(e) => setDistricts(e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Analytics Modules to Include</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                            <label><input type="checkbox" defaultChecked style={{ accentColor: 'var(--gov-green)' }} /> Active Outbreak GIS Mapping &amp; Spot Density</label>
                            <label><input type="checkbox" defaultChecked style={{ accentColor: 'var(--gov-green)' }} /> 5km Ring Vaccination Progress vs Target</label>
                            <label><input type="checkbox" defaultChecked style={{ accentColor: 'var(--gov-green)' }} /> Vaccine Cold-Chain Logistics &amp; Safety Stock Levels</label>
                            <label><input type="checkbox" defaultChecked style={{ accentColor: 'var(--gov-green)' }} /> RT-PCR Laboratory Confirmation Matrix</label>
                        </div>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            if (onDownload) onDownload("PDF");
                            onClose();
                        }}
                    >
                        Generate &amp; Download Official PDF
                    </button>
                </div>
            </div>
        </div>
    );
}
