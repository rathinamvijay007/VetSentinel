import React, { useState } from 'react';

export default function VaccineRequisitionModal({ isOpen, onClose, onSubmit }) {
    const [depot, setDepot] = useState("Pune Central Veterinary Polyclinic");
    const [vaccineType, setVaccineType] = useState("LSD Goat Pox Strain (100-dose vials) — Batch GPV-882");
    const [doses, setDoses] = useState(450);
    const [carrier, setCarrier] = useState("Refrigerated Van MH-12-Q-4012 (Current Temp: 3.8°C)");

    if (!isOpen) return null;

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (onSubmit) {
            onSubmit({
                depot,
                vaccine_type: vaccineType,
                doses: parseInt(doses, 10),
                carrier
            });
        }
        onClose();
    };

    return (
        <div className="modal-overlay active" role="dialog" aria-modal="true">
            <div className="modal-dialog">
                <div className="modal-header">
                    <div className="modal-title">Cold-Chain Vaccine Stock Requisition &amp; Dispatch</div>
                    <button className="modal-close-btn" onClick={onClose} aria-label="Close dialog">✕</button>
                </div>
                <form onSubmit={handleFormSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Destination District Polyclinic Depot</label>
                            <select
                                className="form-select"
                                value={depot}
                                onChange={(e) => setDepot(e.target.value)}
                            >
                                <option>Pune Central Veterinary Polyclinic</option>
                                <option>Ahmednagar District Veterinary Centre (Sangamner)</option>
                                <option>Satara Mobile Veterinary Dispensary (Karad)</option>
                                <option>Solapur Cold Chain Veterinary Hub</option>
                                <option>Kolhapur Milk Union Veterinary Depot</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Vaccine Antigen Formulation</label>
                            <select
                                className="form-select"
                                value={vaccineType}
                                onChange={(e) => setVaccineType(e.target.value)}
                            >
                                <option>LSD Goat Pox Strain (100-dose vials) — Batch GPV-882</option>
                                <option>FMD Polyvalent Inactivated Oil Adjuvant — Batch FMD-9041</option>
                                <option>Anthrax Spore Vaccine — Batch ANX-310</option>
                                <option>PPR Sungri 96 Vaccine — Batch PPR-774</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Required Doses (5km Ring Coverage)</label>
                            <input
                                type="number"
                                className="form-input"
                                value={doses}
                                onChange={(e) => setDoses(e.target.value)}
                                min="50"
                                step="50"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Cold-Chain Vehicle Carrier</label>
                            <select
                                className="form-select"
                                value={carrier}
                                onChange={(e) => setCarrier(e.target.value)}
                            >
                                <option>Refrigerated Van MH-12-Q-4012 (Current Temp: 3.8°C)</option>
                                <option>Refrigerated Van MH-12-Q-4015 (Current Temp: 4.1°C)</option>
                                <option>Mobile Deep-Freeze Unit MH-14-V-8821 (Current Temp: -20°C)</option>
                            </select>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">
                            Approve &amp; Dispatch Cold Chain Supply
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
