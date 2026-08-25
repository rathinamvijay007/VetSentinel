import React from 'react';

export default function OutbreakDossierModal({ isOpen, onClose, outbreak, onAllocateVaccines }) {
    if (!isOpen || !outbreak) return null;

    return (
        <div className="modal-overlay active" role="dialog" aria-modal="true">
            <div className="modal-dialog">
                <div className="modal-header">
                    <div>
                        <div className="modal-title">Epidemiological Outbreak Investigation Dossier</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                            {outbreak.state || 'Maharashtra'} &gt; {outbreak.district || 'Pune'}
                        </div>
                    </div>
                    <button className="modal-close-btn" onClick={onClose} aria-label="Close dialog">✕</button>
                </div>
                <div className="modal-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '12px' }}>
                        <div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Outbreak Identifier</div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, color: 'var(--gov-green-dark)' }}>
                                {outbreak.id || 'OB-021'}
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>Infectious Disease</div>
                            <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--risk-critical)' }}>
                                {outbreak.disease || 'Lumpy Skin Disease'}
                            </div>
                        </div>
                        <span className="badge badge-critical">{outbreak.risk || 'HIGH RISK'}</span>
                    </div>

                    <div className="popup-grid">
                        <div className="popup-grid-item">
                            <div className="popup-item-label">Confirmed Clinical Cases</div>
                            <div className="popup-item-val" style={{ color: 'var(--risk-critical)' }}>{outbreak.cases || 23}</div>
                        </div>
                        <div className="popup-grid-item">
                            <div className="popup-item-label">Suspected Cases</div>
                            <div className="popup-item-val" style={{ color: 'var(--risk-attention)' }}>{outbreak.suspected || 11}</div>
                        </div>
                        <div className="popup-grid-item">
                            <div className="popup-item-label">Animals Under Observation</div>
                            <div className="popup-item-val">{outbreak.animals_affected || outbreak.animalsAffected || 421} Heads</div>
                        </div>
                        <div className="popup-grid-item">
                            <div className="popup-item-label">Containment Perimeter</div>
                            <div className="popup-item-val">{outbreak.containment_zone || '5 km Radius'}</div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Nodal Veterinary Officer in Charge</label>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {outbreak.vet_officer || 'Dr. K. Senthilvel, DVO'}
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Clinical Symptoms & Field Observations</label>
                        <div style={{ fontSize: '12px', lineHeight: 1.4, color: 'var(--text-secondary)', background: '#fafaf9', border: '1px solid #e7e5e4', padding: '10px', borderRadius: '6px' }}>
                            Acute fever (&gt;104°F) accompanied by nodular cutaneous lesions (2-5cm diameter) on neck, trunk, and udder of Holstein Friesian milch cows. Vector fly activity elevated due to unseasonal showers. 5km ring vaccination initiated with homologous Goat Pox vaccine.
                        </div>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={onClose}>Close Dossier</button>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            onClose();
                            if (onAllocateVaccines) onAllocateVaccines(outbreak);
                        }}
                    >
                        Allocate Ring Vaccines →
                    </button>
                </div>
            </div>
        </div>
    );
}
