import React, { useState } from 'react';

export default function DiseaseMap({ onInspectOutbreak, minHeight = "420px" }) {
    const [selectedRisk, setSelectedRisk] = useState("ALL");
    const [selectedDisease, setSelectedDisease] = useState("ALL");
    const [activePopup, setActivePopup] = useState(null);

    const markersData = [
        { id: "LOC-PUN", district: "Pune", block: "Baramati", x: 34.0, y: 52.0, disease: "Lumpy Skin Disease", risk: "HIGH", risk_class: "high-risk", confirmed_cases: 23, suspected_cases: 11, animals_affected: 421, affected_farms: 8 },
        { id: "LOC-AHM", district: "Ahmednagar", block: "Sangamner", x: 42.0, y: 44.0, disease: "Foot & Mouth Disease", risk: "HIGH", risk_class: "high-risk", confirmed_cases: 18, suspected_cases: 7, animals_affected: 310, affected_farms: 6 },
        { id: "LOC-SAT", district: "Satara", block: "Karad Valley", x: 32.0, y: 68.0, disease: "Lumpy Skin Disease", risk: "HIGH", risk_class: "high-risk", confirmed_cases: 14, suspected_cases: 6, animals_affected: 265, affected_farms: 5 },
        { id: "LOC-SOL", district: "Solapur", block: "Pandharpur", x: 48.0, y: 69.0, disease: "Anthrax Surveillance", risk: "MEDIUM", risk_class: "medium-risk", confirmed_cases: 6, suspected_cases: 2, animals_affected: 95, affected_farms: 3 },
        { id: "LOC-KOL", district: "Kolhapur", block: "Shirol Milk Belt", x: 29.0, y: 80.0, disease: "Brucellosis Dairy Cluster", risk: "MEDIUM", risk_class: "medium-risk", confirmed_cases: 9, suspected_cases: 4, animals_affected: 180, affected_farms: 4 },
        { id: "LOC-NAS", district: "Nashik", block: "Dindori Dairy Belt", x: 33.0, y: 32.0, disease: "Foot & Mouth Disease", risk: "MEDIUM", risk_class: "medium-risk", confirmed_cases: 8, suspected_cases: 3, animals_affected: 145, affected_farms: 3 },
        { id: "LOC-CSN", district: "Chh. Sambhajinagar", block: "Paithan", x: 50.0, y: 46.0, disease: "PPR (Goat Plague)", risk: "SUSPECTED", risk_class: "suspected-risk", confirmed_cases: 12, suspected_cases: 8, animals_affected: 220, affected_farms: 7 },
        { id: "LOC-AMR", district: "Amravati", block: "Achalpur", x: 67.0, y: 36.0, disease: "Lumpy Skin Disease", risk: "CONTROLLED", risk_class: "controlled-risk", confirmed_cases: 4, suspected_cases: 1, animals_affected: 60, affected_farms: 2 },
        { id: "LOC-NAG", district: "Nagpur", block: "Katol Zone", x: 82.0, y: 32.0, disease: "PPR (Goat Plague)", risk: "SUSPECTED", risk_class: "suspected-risk", confirmed_cases: 7, suspected_cases: 5, animals_affected: 130, affected_farms: 4 }
    ];

    const filteredMarkers = markersData.filter(m => {
        const matchesRisk = selectedRisk === "ALL" || m.risk === selectedRisk;
        const matchesDisease = selectedDisease === "ALL" || m.disease.toLowerCase().includes(selectedDisease.toLowerCase());
        return matchesRisk && matchesDisease;
    });

    return (
        <div style={{ position: 'relative', width: '100%' }}>
            <div className="map-controls-toolbar">
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <select
                        className="filter-select"
                        value={selectedRisk}
                        onChange={(e) => setSelectedRisk(e.target.value)}
                        aria-label="Filter Map by Risk"
                    >
                        <option value="ALL">All Risk Levels</option>
                        <option value="HIGH">🔴 High Risk</option>
                        <option value="MEDIUM">🟠 Medium Risk</option>
                        <option value="SUSPECTED">🟡 Suspected</option>
                        <option value="CONTROLLED">🟢 Controlled</option>
                    </select>

                    <select
                        className="filter-select"
                        value={selectedDisease}
                        onChange={(e) => setSelectedDisease(e.target.value)}
                        aria-label="Filter Map by Disease"
                    >
                        <option value="ALL">All Diseases</option>
                        <option value="Lumpy Skin Disease">LSD</option>
                        <option value="Foot & Mouth Disease">FMD</option>
                        <option value="Anthrax Surveillance">Anthrax</option>
                        <option value="PPR">PPR</option>
                    </select>
                </div>

                <div className="map-legend-pills">
                    <span className="legend-pill"><span className="legend-dot red"></span> High</span>
                    <span className="legend-pill"><span className="legend-dot orange"></span> Medium</span>
                    <span className="legend-pill"><span className="legend-dot yellow"></span> Suspected</span>
                    <span className="legend-pill"><span className="legend-dot green"></span> Controlled</span>
                </div>
            </div>

            <div className="map-viewport" style={{ minHeight: minHeight, position: 'relative' }}>
                <svg className="map-svg-canvas" viewBox="0 0 800 520">
                    <g id="map_districts">
                        {/* Konkan Strip */}
                        <path className="district-polygon" d="M 140 180 L 175 170 L 190 290 L 170 380 L 145 420 L 130 350 L 135 250 Z" style={{ fill: '#f0f9ff', stroke: '#38bdf8' }} />
                        {/* North Maharashtra (Nashik) */}
                        <path className="district-polygon" d="M 175 170 L 260 120 L 370 125 L 360 210 L 250 220 L 185 220 Z" />
                        {/* Pune & Western Ghats Division (HQ) */}
                        <path className="district-polygon" d="M 190 220 L 290 210 L 345 280 L 290 350 L 205 350 L 180 280 Z" style={{ fill: '#e0f2fe', stroke: '#2563eb', strokeWidth: 2 }} />
                        {/* Satara Division */}
                        <path className="district-polygon" d="M 180 280 L 205 350 L 290 350 L 280 400 L 195 400 L 170 340 Z" />
                        {/* Kolhapur & Sangli (South) */}
                        <path className="district-polygon" d="M 170 380 L 220 350 L 280 370 L 270 450 L 195 450 L 150 420 Z" style={{ fill: '#ecfdf5', stroke: '#059669' }} />
                        {/* Solapur Division */}
                        <path className="district-polygon" d="M 290 320 L 380 300 L 440 370 L 360 430 L 280 370 Z" />
                        {/* Marathwada (Chh. Sambhajinagar) */}
                        <path className="district-polygon" d="M 360 210 L 470 190 L 520 280 L 450 360 L 345 280 Z" />
                        {/* Vidarbha West (Amravati) */}
                        <path className="district-polygon" d="M 470 140 L 590 130 L 610 240 L 510 260 L 460 200 Z" />
                        {/* Vidarbha East (Nagpur) */}
                        <path className="district-polygon" d="M 590 130 L 730 110 L 760 190 L 680 270 L 600 240 Z" style={{ fill: '#fef2f2', stroke: '#f87171' }} />
                    </g>
                    <g id="map_labels">
                        <text x="135" y="270" className="district-label" style={{ fontSize: '9px', fill: '#0284c7' }}>KONKAN</text>
                        <text x="235" y="175" className="district-label">NASHIK</text>
                        <text x="235" y="280" className="district-label" style={{ fontWeight: 800, fill: '#1e40af' }}>PUNE (HQ)</text>
                        <text x="310" y="240" className="district-label">AHMEDNAGAR</text>
                        <text x="215" y="370" className="district-label">SATARA</text>
                        <text x="195" y="425" className="district-label">KOLHAPUR</text>
                        <text x="345" y="375" className="district-label">SOLAPUR</text>
                        <text x="380" y="255" className="district-label">CHH. SAMBHAJINAGAR</text>
                        <text x="510" y="195" className="district-label">AMRAVATI</text>
                        <text x="650" y="175" className="district-label">NAGPUR</text>
                    </g>
                </svg>

                {/* Animated Map Marker Pins */}
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                    {filteredMarkers.map((m) => (
                        <div
                            key={m.id}
                            className={`map-marker-pin ${m.risk_class}`}
                            style={{ left: `${m.x}%`, top: `${m.y}%`, pointerEvents: 'auto' }}
                            onClick={() => setActivePopup(m)}
                        >
                            <div className="marker-pulse-ring"></div>
                            <div className="marker-core"></div>
                        </div>
                    ))}
                </div>

                {/* Interactive Popup Card */}
                {activePopup && (
                    <div
                        className="map-popup-card active"
                        style={{
                            left: `${Math.min(activePopup.x * 6 + 10, 480)}px`,
                            top: `${Math.min(activePopup.y * 3.5, 200)}px`
                        }}
                    >
                        <div className="popup-header">
                            <div>
                                <div className="popup-disease-title">{activePopup.disease}</div>
                                <div className="popup-district-sub">{activePopup.district} • {activePopup.block}</div>
                            </div>
                            <button className="popup-close-btn" onClick={() => setActivePopup(null)}>✕</button>
                        </div>
                        <div className="popup-grid">
                            <div className="popup-grid-item">
                                <div className="popup-item-label">Confirmed Cases</div>
                                <div className="popup-item-val" style={{ color: 'var(--risk-critical)' }}>{activePopup.confirmed_cases}</div>
                            </div>
                            <div className="popup-grid-item">
                                <div className="popup-item-label">Suspected Cases</div>
                                <div className="popup-item-val" style={{ color: 'var(--risk-attention)' }}>{activePopup.suspected_cases}</div>
                            </div>
                            <div className="popup-grid-item">
                                <div className="popup-item-label">Affected Farms</div>
                                <div className="popup-item-val">{activePopup.affected_farms}</div>
                            </div>
                            <div className="popup-grid-item">
                                <div className="popup-item-label">Animals Affected</div>
                                <div className="popup-item-val">{activePopup.animals_affected}</div>
                            </div>
                        </div>
                        <button
                            className="btn btn-primary btn-sm"
                            style={{ width: '100%' }}
                            onClick={() => {
                                if (onInspectOutbreak) onInspectOutbreak(activePopup);
                                setActivePopup(null);
                            }}
                        >
                            View Outbreak Dossier
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
