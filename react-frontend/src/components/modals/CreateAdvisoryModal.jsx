import React, { useState } from 'react';

export default function CreateAdvisoryModal({ isOpen, onClose, onSubmit }) {
    const [urgency, setUrgency] = useState("CRITICAL");
    const [title, setTitle] = useState("Mandatory Biosecurity & Cattle Movement Restrictions in Western Districts");
    const [districts, setDistricts] = useState("Pune, Ahmednagar, Satara, Solapur, Kolhapur");
    const [englishText, setEnglishText] = useState("In exercise of powers under Section 6 of The Prevention and Control of Infectious and Contagious Diseases in Animals Act, 2009, all livestock transport and weekly markets within 10km of active clusters are restricted.");
    const [marathiText, setMarathiText] = useState("पशुसंवर्धन विभागाच्या निर्देशानुसार सक्रिय संसर्ग क्षेत्रातील ५ किमी परिघात जनावरांची वाहतूक व जनावरांचे आठवडे बाजार तात्पुरते बंद ठेवण्याचे आदेश देण्यात येत आहेत.");

    if (!isOpen) return null;

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (onSubmit) {
            onSubmit({
                urgency,
                title,
                districts,
                english_text: englishText,
                marathi_text: marathiText
            });
        }
        onClose();
    };

    return (
        <div className="modal-overlay active" role="dialog" aria-modal="true">
            <div className="modal-dialog">
                <div className="modal-header">
                    <div className="modal-title">Publish Official Disease Control Advisory</div>
                    <button className="modal-close-btn" onClick={onClose} aria-label="Close dialog">✕</button>
                </div>
                <form onSubmit={handleFormSubmit}>
                    <div className="modal-body">
                        <div className="form-group">
                            <label className="form-label">Advisory Urgency Level</label>
                            <select
                                className="form-select"
                                value={urgency}
                                onChange={(e) => setUrgency(e.target.value)}
                            >
                                <option value="CRITICAL">🔴 CRITICAL — Immediate Shandy Ban & Quarantine Order</option>
                                <option value="HIGH">🟠 HIGH — Ring Vaccination & Bio-Security Protocol</option>
                                <option value="WARNING">🟡 WARNING — Vector Control & Vigilance Notice</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Advisory Subject / Title</label>
                            <input
                                type="text"
                                className="form-input"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Target Jurisdictions</label>
                            <input
                                type="text"
                                className="form-input"
                                value={districts}
                                onChange={(e) => setDistricts(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Statutory Text (English)</label>
                            <textarea
                                className="form-textarea"
                                rows={3}
                                value={englishText}
                                onChange={(e) => setEnglishText(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Official Translation (Marathi / Regional)</label>
                            <textarea
                                className="form-textarea"
                                rows={2}
                                value={marathiText}
                                onChange={(e) => setMarathiText(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary">
                            Broadcast to District Control Rooms
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
