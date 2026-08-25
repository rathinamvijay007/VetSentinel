import React from 'react';

export default function ReportsView({ onOpenGenerateReportModal, onDownloadReport }) {
    return (
        <section className="view-section active">
            <div className="page-heading-area">
                <div className="page-heading-info">
                    <h1>Official Epidemiological Bulletins &amp; Gazetted Reports</h1>
                    <p>Generate, review, and download official weekly disease surveillance bulletins and district audit reports.</p>
                </div>
                <div className="page-heading-actions">
                    <button className="btn btn-primary btn-sm" onClick={onOpenGenerateReportModal}>
                        + Generate Custom Report
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="card-panel">
                    <div className="card-panel-header">
                        <div>
                            <strong>Weekly State Livestock Epidemiological Disease Bulletin (Week 34)</strong>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>Published: 25 Aug 2026 • Format: Gazetted PDF Report</p>
                        </div>
                        <button className="btn btn-secondary btn-sm" onClick={() => onDownloadReport && onDownloadReport("PDF")}>
                            Download Official PDF
                        </button>
                    </div>
                </div>

                <div className="card-panel">
                    <div className="card-panel-header">
                        <div>
                            <strong>Monthly Ring Vaccination Audit &amp; Serological Benchmark Report</strong>
                            <p style={{ fontSize: '12px', color: '#64748b' }}>Published: 20 Aug 2026 • Format: Excel &amp; PDF</p>
                        </div>
                        <button className="btn btn-secondary btn-sm" onClick={() => onDownloadReport && onDownloadReport("PDF")}>
                            Download Report
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
