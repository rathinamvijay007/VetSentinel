import React, { useState } from 'react';

export default function DiseaseMap({ onInspectOutbreak, minHeight = "460px" }) {
    const [mapMode, setMapMode] = useState("HEATMAP"); // "HEATMAP", "CONTAINMENT", "PINS", "HYBRID"
    const [selectedRisk, setSelectedRisk] = useState("ALL");
    const [selectedDisease, setSelectedDisease] = useState("ALL");
    const [heatRadius, setHeatRadius] = useState(1.0); // 0.6x to 1.5x
    const [heatOpacity, setHeatOpacity] = useState(0.85); // 0.4 to 1.0
    const [activePopup, setActivePopup] = useState(null);

    // Deterministic Spatial Clusters & Heat Hotspots across Maharashtra
    const hotspotsData = [
        {
            id: "LOC-PUN",
            district: "Pune",
            block: "Baramati & Haveli",
            cx: 260,
            cy: 280,
            xPct: 34.0,
            yPct: 52.0,
            intensity: 0.94,
            disease: "Lumpy Skin Disease",
            risk: "CRITICAL",
            confirmed_cases: 23,
            suspected_cases: 11,
            animals_affected: 421,
            affected_farms: 8,
            radiusKm: 5.0,
            containmentStatus: "Active 5km Ring"
        },
        {
            id: "LOC-AHM",
            district: "Ahmednagar",
            block: "Sangamner Corridor",
            cx: 310,
            cy: 240,
            xPct: 42.0,
            yPct: 44.0,
            intensity: 0.82,
            disease: "Foot & Mouth Disease",
            risk: "HIGH",
            confirmed_cases: 18,
            suspected_cases: 7,
            animals_affected: 310,
            affected_farms: 6,
            radiusKm: 5.0,
            containmentStatus: "Quarantine Active"
        },
        {
            id: "LOC-SAT",
            district: "Satara",
            block: "Karad Valley",
            cx: 240,
            cy: 370,
            xPct: 32.0,
            yPct: 68.0,
            intensity: 0.76,
            disease: "Lumpy Skin Disease",
            risk: "HIGH",
            confirmed_cases: 14,
            suspected_cases: 6,
            animals_affected: 265,
            affected_farms: 5,
            radiusKm: 4.5,
            containmentStatus: "Ring Vaccination"
        },
        {
            id: "LOC-SOL",
            district: "Solapur",
            block: "Pandharpur Zone",
            cx: 360,
            cy: 375,
            xPct: 48.0,
            yPct: 69.0,
            intensity: 0.58,
            disease: "Anthrax Surveillance",
            risk: "MEDIUM",
            confirmed_cases: 6,
            suspected_cases: 2,
            animals_affected: 95,
            affected_farms: 3,
            radiusKm: 3.0,
            containmentStatus: "Biosecurity Buffer"
        },
        {
            id: "LOC-KOL",
            district: "Kolhapur",
            block: "Shirol Milk Belt",
            cx: 215,
            cy: 430,
            xPct: 29.0,
            yPct: 80.0,
            intensity: 0.64,
            disease: "Brucellosis Dairy Cluster",
            risk: "MEDIUM",
            confirmed_cases: 9,
            suspected_cases: 4,
            animals_affected: 180,
            affected_farms: 4,
            radiusKm: 3.5,
            containmentStatus: "Milk Ring Testing"
        },
        {
            id: "LOC-NAS",
            district: "Nashik",
            block: "Dindori Dairy Belt",
            cx: 245,
            cy: 175,
            xPct: 33.0,
            yPct: 32.0,
            intensity: 0.60,
            disease: "Foot & Mouth Disease",
            risk: "MEDIUM",
            confirmed_cases: 8,
            suspected_cases: 3,
            animals_affected: 145,
            affected_farms: 3,
            radiusKm: 3.5,
            containmentStatus: "Buffer Inoculation"
        },
        {
            id: "LOC-CSN",
            district: "Chh. Sambhajinagar",
            block: "Paithan",
            cx: 390,
            cy: 255,
            xPct: 50.0,
            yPct: 46.0,
            intensity: 0.52,
            disease: "PPR (Goat Plague)",
            risk: "SUSPECTED",
            confirmed_cases: 12,
            suspected_cases: 8,
            animals_affected: 220,
            affected_farms: 7,
            radiusKm: 4.0,
            containmentStatus: "Surveillance Active"
        },
        {
            id: "LOC-AMR",
            district: "Amravati",
            block: "Achalpur",
            cx: 520,
            cy: 195,
            xPct: 67.0,
            yPct: 36.0,
            intensity: 0.35,
            disease: "Lumpy Skin Disease",
            risk: "CONTROLLED",
            confirmed_cases: 4,
            suspected_cases: 1,
            animals_affected: 60,
            affected_farms: 2,
            radiusKm: 2.0,
            containmentStatus: "Controlled"
        },
        {
            id: "LOC-NAG",
            district: "Nagpur",
            block: "Katol Zone",
            cx: 650,
            cy: 175,
            xPct: 82.0,
            yPct: 32.0,
            intensity: 0.45,
            disease: "PPR (Goat Plague)",
            risk: "SUSPECTED",
            confirmed_cases: 7,
            suspected_cases: 5,
            animals_affected: 130,
            affected_farms: 4,
            radiusKm: 2.5,
            containmentStatus: "Surveillance Active"
        }
    ];

    const filteredHotspots = hotspotsData.filter(m => {
        const matchesRisk = selectedRisk === "ALL" || m.risk === selectedRisk;
        const matchesDisease = selectedDisease === "ALL" || m.disease.toLowerCase().includes(selectedDisease.toLowerCase());
        return matchesRisk && matchesDisease;
    });

    return (
        <div style={{ position: 'relative', width: '100%' }}>
            {/* Top Toolbar: Mode Switcher & Filters */}
            <div className="map-controls-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                {/* Layer Mode Switcher */}
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <button
                        className={`btn btn-sm ${mapMode === 'HEATMAP' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setMapMode('HEATMAP')}
                    >
                        🔥 Spatial Heatmap
                    </button>
                    <button
                        className={`btn btn-sm ${mapMode === 'CONTAINMENT' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setMapMode('CONTAINMENT')}
                    >
                        ⭕ Ring Containment
                    </button>
                    <button
                        className={`btn btn-sm ${mapMode === 'HYBRID' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setMapMode('HYBRID')}
                    >
                        🌐 Hybrid Multi-Layer
                    </button>
                    <button
                        className={`btn btn-sm ${mapMode === 'PINS' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setMapMode('PINS')}
                    >
                        📍 Cluster Pins
                    </button>
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <select
                        className="filter-select"
                        value={selectedRisk}
                        onChange={(e) => setSelectedRisk(e.target.value)}
                        aria-label="Filter Map by Risk"
                    >
                        <option value="ALL">All Risk Levels</option>
                        <option value="CRITICAL">🔴 Critical Risk (0.8 - 1.0)</option>
                        <option value="HIGH">🟠 High Risk (0.6 - 0.8)</option>
                        <option value="MEDIUM">🟡 Medium Risk (0.4 - 0.6)</option>
                        <option value="CONTROLLED">🟢 Controlled (&lt; 0.4)</option>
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

                    {/* Radius Slider */}
                    {(mapMode === 'HEATMAP' || mapMode === 'HYBRID') && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#475569', background: '#fff', padding: '3px 8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                            <span>Radius:</span>
                            <input
                                type="range"
                                min="0.6"
                                max="1.5"
                                step="0.1"
                                value={heatRadius}
                                onChange={(e) => setHeatRadius(parseFloat(e.target.value))}
                                style={{ width: '60px', accentColor: 'var(--gov-green)' }}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Map Canvas with SVG Heatmap Engine */}
            <div className="map-viewport" style={{ minHeight: minHeight, position: 'relative', background: '#0b132b', overflow: 'hidden' }}>
                <svg className="map-svg-canvas" viewBox="0 0 800 520" style={{ width: '100%', height: '100%' }}>
                    {/* SVG Filters for Smooth Heatmap Density Blurring */}
                    <defs>
                        <filter id="heatGlow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blur" />
                            <feMerge>
                                <feMergeNode in="blur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>

                        {/* Critical Heat Radial Gradient */}
                        <radialGradient id="heatGradCritical" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#dc2626" stopOpacity="0.95" />
                            <stop offset="35%" stopColor="#ea580c" stopOpacity="0.80" />
                            <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.50" />
                            <stop offset="85%" stopColor="#10b981" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                        </radialGradient>

                        {/* High Heat Radial Gradient */}
                        <radialGradient id="heatGradHigh" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#ea580c" stopOpacity="0.90" />
                            <stop offset="40%" stopColor="#f59e0b" stopOpacity="0.70" />
                            <stop offset="75%" stopColor="#10b981" stopOpacity="0.30" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                        </radialGradient>

                        {/* Moderate Heat Radial Gradient */}
                        <radialGradient id="heatGradMedium" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#d97706" stopOpacity="0.85" />
                            <stop offset="50%" stopColor="#eab308" stopOpacity="0.55" />
                            <stop offset="80%" stopColor="#059669" stopOpacity="0.20" />
                            <stop offset="100%" stopColor="#059669" stopOpacity="0" />
                        </radialGradient>

                        {/* Controlled Heat Radial Gradient */}
                        <radialGradient id="heatGradControlled" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.75" />
                            <stop offset="60%" stopColor="#047857" stopOpacity="0.35" />
                            <stop offset="100%" stopColor="#047857" stopOpacity="0" />
                        </radialGradient>
                    </defs>

                    {/* Maharashtra Base District Boundaries (Dark Mode Cartography) */}
                    <g id="map_districts_dark">
                        {/* Konkan Strip */}
                        <path className="district-polygon" d="M 140 180 L 175 170 L 190 290 L 170 380 L 145 420 L 130 350 L 135 250 Z" style={{ fill: '#111d3d', stroke: '#1e3a8a', strokeWidth: 1.5 }} />
                        {/* North Maharashtra (Nashik/Dhule) */}
                        <path className="district-polygon" d="M 175 170 L 260 120 L 370 125 L 360 210 L 250 220 L 185 220 Z" style={{ fill: '#0f172a', stroke: '#334155', strokeWidth: 1.5 }} />
                        {/* Pune & Western Ghats Division (HQ) */}
                        <path className="district-polygon" d="M 190 220 L 290 210 L 345 280 L 290 350 L 205 350 L 180 280 Z" style={{ fill: '#1e293b', stroke: '#3b82f6', strokeWidth: 2 }} />
                        {/* Satara Division */}
                        <path className="district-polygon" d="M 180 280 L 205 350 L 290 350 L 280 400 L 195 400 L 170 340 Z" style={{ fill: '#0f172a', stroke: '#334155', strokeWidth: 1.5 }} />
                        {/* Kolhapur & Sangli */}
                        <path className="district-polygon" d="M 170 380 L 220 350 L 280 370 L 270 450 L 195 450 L 150 420 Z" style={{ fill: '#111d3d', stroke: '#10b981', strokeWidth: 1.5 }} />
                        {/* Solapur Division */}
                        <path className="district-polygon" d="M 290 320 L 380 300 L 440 370 L 360 430 L 280 370 Z" style={{ fill: '#0f172a', stroke: '#334155', strokeWidth: 1.5 }} />
                        {/* Marathwada (Chh. Sambhajinagar) */}
                        <path className="district-polygon" d="M 360 210 L 470 190 L 520 280 L 450 360 L 345 280 Z" style={{ fill: '#111d3d', stroke: '#334155', strokeWidth: 1.5 }} />
                        {/* Vidarbha West (Amravati) */}
                        <path className="district-polygon" d="M 470 140 L 590 130 L 610 240 L 510 260 L 460 200 Z" style={{ fill: '#0f172a', stroke: '#334155', strokeWidth: 1.5 }} />
                        {/* Vidarbha East (Nagpur) */}
                        <path className="district-polygon" d="M 590 130 L 730 110 L 760 190 L 680 270 L 600 240 Z" style={{ fill: '#111d3d', stroke: '#475569', strokeWidth: 1.5 }} />
                    </g>

                    {/* District Labels */}
                    <g id="map_labels_dark">
                        <text x="135" y="270" style={{ fontSize: '9px', fill: '#38bdf8', fontWeight: 600 }}>KONKAN</text>
                        <text x="235" y="175" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 600 }}>NASHIK</text>
                        <text x="235" y="280" style={{ fontSize: '11px', fill: '#60a5fa', fontWeight: 800 }}>PUNE (HQ)</text>
                        <text x="310" y="240" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 600 }}>AHMEDNAGAR</text>
                        <text x="215" y="370" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 600 }}>SATARA</text>
                        <text x="195" y="425" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 600 }}>KOLHAPUR</text>
                        <text x="345" y="375" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 600 }}>SOLAPUR</text>
                        <text x="380" y="255" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 600 }}>CHH. SAMBHAJINAGAR</text>
                        <text x="510" y="195" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 600 }}>AMRAVATI</text>
                        <text x="650" y="175" style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 600 }}>NAGPUR</text>
                    </g>

                    {/* =========================================================================
                        LAYER 1: SPATIAL HEATMAP DENSITY (RADIAL KERNEL DENSITY ESTIMATION)
                        ========================================================================= */}
                    {(mapMode === 'HEATMAP' || mapMode === 'HYBRID') && (
                        <g id="heatmap_density_layer" filter="url(#heatGlow)" opacity={heatOpacity}>
                            {filteredHotspots.map((h) => {
                                const baseR = (30 + h.intensity * 45) * heatRadius;
                                const gradId = h.intensity >= 0.85
                                    ? 'url(#heatGradCritical)'
                                    : h.intensity >= 0.70
                                    ? 'url(#heatGradHigh)'
                                    : h.intensity >= 0.50
                                    ? 'url(#heatGradMedium)'
                                    : 'url(#heatGradControlled)';

                                return (
                                    <g key={`heat-${h.id}`} onClick={() => setActivePopup(h)} style={{ cursor: 'pointer' }}>
                                        {/* Outer Heat Field Halo */}
                                        <circle
                                            cx={h.cx}
                                            cy={h.cy}
                                            r={baseR * 1.3}
                                            fill={gradId}
                                            opacity="0.4"
                                        />
                                        {/* Core Heat Density */}
                                        <circle
                                            cx={h.cx}
                                            cy={h.cy}
                                            r={baseR}
                                            fill={gradId}
                                            opacity="0.85"
                                        />
                                        {/* Epicenter Core Dot */}
                                        <circle
                                            cx={h.cx}
                                            cy={h.cy}
                                            r={6 * heatRadius}
                                            fill="#ffffff"
                                            opacity="0.9"
                                        />
                                    </g>
                                );
                            })}
                        </g>
                    )}

                    {/* =========================================================================
                        LAYER 2: RING CONTAINMENT OVERLAYS (1km, 5km, 10km BUFFER ZONES)
                        ========================================================================= */}
                    {(mapMode === 'CONTAINMENT' || mapMode === 'HYBRID') && (
                        <g id="containment_rings_layer">
                            {filteredHotspots.map((h) => (
                                <g key={`ring-${h.id}`} onClick={() => setActivePopup(h)} style={{ cursor: 'pointer' }}>
                                    {/* 10km Green Buffer Ring */}
                                    <circle
                                        cx={h.cx}
                                        cy={h.cy}
                                        r={65}
                                        fill="none"
                                        stroke="#10b981"
                                        strokeWidth="1.5"
                                        strokeDasharray="4,4"
                                        opacity="0.7"
                                    />
                                    {/* 5km Orange Surveillance Ring */}
                                    <circle
                                        cx={h.cx}
                                        cy={h.cy}
                                        r={42}
                                        fill="rgba(234, 88, 12, 0.12)"
                                        stroke="#ea580c"
                                        strokeWidth="2"
                                        opacity="0.9"
                                    />
                                    {/* 1km Red Infected Epicenter */}
                                    <circle
                                        cx={h.cx}
                                        cy={h.cy}
                                        r={18}
                                        fill="rgba(220, 38, 38, 0.35)"
                                        stroke="#dc2626"
                                        strokeWidth="2.5"
                                    />
                                </g>
                            ))}
                        </g>
                    )}
                </svg>

                {/* =========================================================================
                    LAYER 3: ANIMATED PIN MARKERS (IF PINS OR HYBRID ACTIVE)
                    ========================================================================= */}
                {(mapMode === 'PINS' || mapMode === 'HYBRID') && (
                    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                        {filteredHotspots.map((m) => (
                            <div
                                key={`pin-${m.id}`}
                                className={`map-marker-pin ${m.risk === 'CRITICAL' || m.risk === 'HIGH' ? 'high-risk' : m.risk === 'MEDIUM' ? 'medium-risk' : 'controlled-risk'}`}
                                style={{ left: `${m.xPct}%`, top: `${m.yPct}%`, pointerEvents: 'auto' }}
                                onClick={() => setActivePopup(m)}
                            >
                                <div className="marker-pulse-ring"></div>
                                <div className="marker-core"></div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Floating Heatmap HUD & Intensity Gradient Scale */}
                <div style={{
                    position: 'absolute',
                    bottom: '14px',
                    left: '14px',
                    background: 'rgba(11, 19, 43, 0.88)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    padding: '10px 14px',
                    color: '#fff',
                    fontSize: '11px',
                    zIndex: 20,
                    minWidth: '240px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.4)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontWeight: 700, color: '#f8fafc', letterSpacing: '0.04em' }}>🔥 SPATIAL DISEASE DENSITY</span>
                        <span style={{ fontSize: '10px', color: '#38bdf8', fontWeight: 600 }}>M8 Kernel Density</span>
                    </div>

                    {/* Gradient Bar */}
                    <div style={{
                        width: '100%',
                        height: '8px',
                        borderRadius: '4px',
                        background: 'linear-gradient(90deg, #10b981 0%, #f59e0b 35%, #ea580c 70%, #dc2626 100%)',
                        marginBottom: '4px'
                    }}></div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9.5px', color: '#94a3b8' }}>
                        <span>0.0 (Low)</span>
                        <span>0.4 (Moderate)</span>
                        <span>0.7 (High)</span>
                        <span style={{ color: '#f87171', fontWeight: 700 }}>1.0 (Critical)</span>
                    </div>

                    <div style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '6px', fontSize: '10.5px', color: '#cbd5e1' }}>
                        <span>Primary Epicenter: </span>
                        <strong style={{ color: '#f87171' }}>Pune (0.94 Intensity)</strong>
                    </div>
                </div>

                {/* Hotspot Hover / Click Inspection Popup */}
                {activePopup && (
                    <div
                        className="map-popup-card active"
                        style={{
                            left: `${Math.min(activePopup.xPct * 6 + 10, 480)}px`,
                            top: `${Math.min(activePopup.yPct * 3.5, 200)}px`,
                            background: '#0b132b',
                            borderColor: '#1e3a8a',
                            color: '#f8fafc'
                        }}
                    >
                        <div className="popup-header" style={{ borderBottomColor: '#1e293b' }}>
                            <div>
                                <div className="popup-disease-title" style={{ color: '#38bdf8' }}>{activePopup.disease}</div>
                                <div className="popup-district-sub" style={{ color: '#94a3b8' }}>
                                    {activePopup.district} • {activePopup.block}
                                </div>
                            </div>
                            <button className="popup-close-btn" style={{ color: '#94a3b8' }} onClick={() => setActivePopup(null)}>✕</button>
                        </div>
                        <div className="popup-grid">
                            <div className="popup-grid-item" style={{ background: '#111d3d', borderColor: '#1e293b' }}>
                                <div className="popup-item-label" style={{ color: '#94a3b8' }}>Spatial Intensity</div>
                                <div className="popup-item-val" style={{ color: activePopup.intensity >= 0.8 ? '#f87171' : '#fbbf24' }}>
                                    {(activePopup.intensity * 100).toFixed(0)}% (Density {activePopup.intensity})
                                </div>
                            </div>
                            <div className="popup-grid-item" style={{ background: '#111d3d', borderColor: '#1e293b' }}>
                                <div className="popup-item-label" style={{ color: '#94a3b8' }}>Confirmed Cases</div>
                                <div className="popup-item-val" style={{ color: '#f87171' }}>{activePopup.confirmed_cases}</div>
                            </div>
                            <div className="popup-grid-item" style={{ background: '#111d3d', borderColor: '#1e293b' }}>
                                <div className="popup-item-label" style={{ color: '#94a3b8' }}>Affected Herds</div>
                                <div className="popup-item-val" style={{ color: '#f8fafc' }}>{activePopup.animals_affected} heads</div>
                            </div>
                            <div className="popup-grid-item" style={{ background: '#111d3d', borderColor: '#1e293b' }}>
                                <div className="popup-item-label" style={{ color: '#94a3b8' }}>Containment Zone</div>
                                <div className="popup-item-val" style={{ color: '#34d399', fontSize: '11.5px' }}>{activePopup.containmentStatus}</div>
                            </div>
                        </div>
                        <button
                            className="btn btn-primary btn-sm"
                            style={{ width: '100%', marginTop: '6px' }}
                            onClick={() => {
                                if (onInspectOutbreak) onInspectOutbreak(activePopup);
                                setActivePopup(null);
                            }}
                        >
                            Inspect Outbreak Dossier
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
