/**
 * SmartLivestock / VetSentinel - Government Livestock Health Command Center
 * Live Vector GIS Surveillance Map Component
 * High-accuracy representation of Tamil Nadu districts with outbreak pins & containment perimeters
 */

class LivestockDiseaseMap {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = Object.assign({
            initialZoom: 1,
            selectedRisk: "ALL",
            selectedDisease: "ALL",
            searchQuery: "",
            showContainmentZones: true,
            onMarkerClick: null
        }, options);

        this.markersData = window.MockData ? window.MockData.mapMarkers : [];
        this.activePopupMarkerId = null;
        this.init();
    }

    init() {
        if (!this.container) return;
        this.renderMapStructure();
        this.bindEvents();
        this.renderMarkers();
    }

    renderMapStructure() {
        this.container.innerHTML = `
            <div class="map-component-container">
                <!-- Map Toolbar -->
                <div class="map-controls-toolbar">
                    <div class="map-filters-group">
                        <select id="mapRiskFilter" class="filter-select" aria-label="Filter by Risk Level">
                            <option value="ALL">All Risk Levels (8 Sites)</option>
                            <option value="HIGH">🔴 High Risk (Level 3/4)</option>
                            <option value="MEDIUM">🟠 Medium Risk</option>
                            <option value="SUSPECTED">🟡 Suspected Cases</option>
                            <option value="CONTROLLED">🟢 Controlled / Post-Outbreak</option>
                        </select>

                        <select id="mapDiseaseFilter" class="filter-select" aria-label="Filter by Disease">
                            <option value="ALL">All Diseases</option>
                            <option value="Lumpy Skin Disease">Lumpy Skin Disease (LSD)</option>
                            <option value="Foot & Mouth Disease">Foot & Mouth Disease (FMD)</option>
                            <option value="Anthrax Surveillance">Anthrax</option>
                            <option value="PPR (Goat Plague)">PPR (Goat Plague)</option>
                            <option value="Brucellosis">Brucellosis</option>
                            <option value="Black Quarter (BQ)">Black Quarter (BQ)</option>
                            <option value="Haemorrhagic Septicaemia">Haemorrhagic Septicaemia</option>
                        </select>

                        <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:600; color:var(--text-secondary); cursor:pointer; margin-left:6px;">
                            <input type="checkbox" id="mapContainmentToggle" checked style="accent-color:var(--gov-green);">
                            5km Buffer Rings
                        </label>
                    </div>

                    <div class="map-legend-pills">
                        <span class="legend-pill"><span class="legend-dot red"></span> High Risk</span>
                        <span class="legend-pill"><span class="legend-dot orange"></span> Medium Risk</span>
                        <span class="legend-pill"><span class="legend-dot yellow"></span> Suspected</span>
                        <span class="legend-pill"><span class="legend-dot green"></span> Controlled</span>
                    </div>
                </div>

                <!-- Map Viewport -->
                <div class="map-viewport" id="mapViewport">
                    <!-- SVG Geographic Canvas -->
                    <svg class="map-svg-canvas" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid meet" id="mapSvgElement">
                        <defs>
                            <!-- Gradients for containment zone rings -->
                            <radialGradient id="highRiskZoneGrad" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stop-color="rgba(220, 38, 38, 0.45)"/>
                                <stop offset="60%" stop-color="rgba(220, 38, 38, 0.18)"/>
                                <stop offset="100%" stop-color="rgba(220, 38, 38, 0.0)"/>
                            </radialGradient>
                            <radialGradient id="medRiskZoneGrad" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stop-color="rgba(234, 88, 12, 0.4)"/>
                                <stop offset="60%" stop-color="rgba(234, 88, 12, 0.15)"/>
                                <stop offset="100%" stop-color="rgba(234, 88, 12, 0.0)"/>
                            </radialGradient>
                            <radialGradient id="ctrlRiskZoneGrad" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stop-color="rgba(5, 150, 105, 0.35)"/>
                                <stop offset="100%" stop-color="rgba(5, 150, 105, 0.0)"/>
                            </radialGradient>
                            <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" stroke-width="0.75" stroke-dasharray="2,2"/>
                            </pattern>
                        </defs>

                        <!-- Background Geo Grid -->
                        <rect width="100%" height="100%" fill="url(#gridPattern)" />

                        <!-- Regional District Boundaries Representation (Maharashtra State Divisions) -->
                        <g id="districtLayersGroup">
                            <!-- Konkan Strip -->
                            <path class="district-polygon" data-name="Konkan" d="M 140 180 L 175 170 L 190 290 L 170 380 L 145 420 L 130 350 L 135 250 Z" style="fill:#f0f9ff; stroke:#38bdf8;" />
                            <!-- North Maharashtra (Nashik / Dhule / Jalgaon) -->
                            <path class="district-polygon" data-name="Nashik" d="M 175 170 L 260 120 L 370 125 L 360 210 L 250 220 L 185 220 Z" />
                            <!-- Pune & Western Ghats Division (HQ) -->
                            <path class="district-polygon" data-name="Pune" d="M 190 220 L 290 210 L 345 280 L 290 350 L 205 350 L 180 280 Z" style="fill:#e0f2fe; stroke:#2563eb; stroke-width:2;" />
                            <!-- Satara Division -->
                            <path class="district-polygon" data-name="Satara" d="M 180 280 L 205 350 L 290 350 L 280 400 L 195 400 L 170 340 Z" />
                            <!-- Kolhapur & Sangli (South) -->
                            <path class="district-polygon" data-name="Kolhapur" d="M 170 380 L 220 350 L 280 370 L 270 450 L 195 450 L 150 420 Z" style="fill:#ecfdf5; stroke:#059669;" />
                            <!-- Solapur Division -->
                            <path class="district-polygon" data-name="Solapur" d="M 290 320 L 380 300 L 440 370 L 360 430 L 280 370 Z" />
                            <!-- Marathwada (Chh. Sambhaji Nagar / Jalna / Latur / Nanded) -->
                            <path class="district-polygon" data-name="Marathwada" d="M 360 210 L 470 190 L 520 280 L 450 360 L 345 280 Z" />
                            <!-- Vidarbha West (Amravati / Akola / Yavatmal) -->
                            <path class="district-polygon" data-name="Amravati" d="M 470 140 L 590 130 L 610 240 L 510 260 L 460 200 Z" />
                            <!-- Vidarbha East (Nagpur / Wardha / Bhandara / Chandrapur) -->
                            <path class="district-polygon" data-name="Nagpur" d="M 590 130 L 730 110 L 760 190 L 680 270 L 600 240 Z" style="fill:#fef2f2; stroke:#f87171;" />
                        </g>

                        <!-- District Labels -->
                        <g id="districtLabelsGroup">
                            <text x="135" y="270" class="district-label" style="font-size:9px; fill:#0284c7;">KONKAN</text>
                            <text x="235" y="175" class="district-label">NASHIK</text>
                            <text x="235" y="280" class="district-label" style="font-weight:800; fill:#1e40af;">PUNE (HQ)</text>
                            <text x="310" y="240" class="district-label">AHMEDNAGAR</text>
                            <text x="215" y="370" class="district-label">SATARA</text>
                            <text x="195" y="425" class="district-label">KOLHAPUR</text>
                            <text x="345" y="375" class="district-label">SOLAPUR</text>
                            <text x="380" y="255" class="district-label">CHH. SAMBHAJI NAGAR</text>
                            <text x="440" y="335" class="district-label">LATUR</text>
                            <text x="510" y="195" class="district-label">AMRAVATI</text>
                            <text x="650" y="175" class="district-label">NAGPUR</text>
                        </g>

                        <!-- Containment Buffer Radius Circles (Dynamic) -->
                        <g id="containmentRingsGroup"></g>
                    </svg>

                    <!-- HTML Marker Overlay Container -->
                    <div id="markersOverlayContainer" style="position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:none;"></div>

                    <!-- Interactive Popup Card -->
                    <div class="map-popup-card" id="mapMarkerPopup">
                        <div class="popup-header">
                            <div>
                                <div class="popup-disease-title" id="popDiseaseTitle">Lumpy Skin Disease</div>
                                <div class="popup-district-sub" id="popDistrictSub">Coimbatore • Pollachi Block</div>
                            </div>
                            <button class="popup-close-btn" id="popCloseBtn" aria-label="Close Popup">✕</button>
                        </div>
                        <div class="popup-badges-row">
                            <span class="badge badge-critical" id="popRiskBadge">HIGH RISK</span>
                            <span class="badge badge-active" id="popStatusBadge">ACTIVE OUTBREAK</span>
                        </div>
                        <div class="popup-grid">
                            <div class="popup-grid-item">
                                <div class="popup-item-label">Confirmed Cases</div>
                                <div class="popup-item-val" id="popConfirmedCases" style="color:var(--risk-critical);">23</div>
                            </div>
                            <div class="popup-grid-item">
                                <div class="popup-item-label">Suspected Cases</div>
                                <div class="popup-item-val" id="popSuspectedCases" style="color:var(--risk-attention);">11</div>
                            </div>
                            <div class="popup-grid-item">
                                <div class="popup-item-label">Affected Farms</div>
                                <div class="popup-item-val" id="popAffectedFarms">8 Units</div>
                            </div>
                            <div class="popup-grid-item">
                                <div class="popup-item-label">Animals Affected</div>
                                <div class="popup-item-val" id="popAnimalsAffected">421 Cattle</div>
                            </div>
                        </div>
                        <div style="font-size:11px; color:var(--text-secondary); line-height:1.3; background:#f8fafc; border:1px solid #e2e8f0; border-radius:4px; padding:6px 8px;">
                            <strong style="color:var(--text-primary);">Bio-Security Status:</strong> <span id="popBioStatus">5km Ring Vaccination Active</span>
                        </div>
                        <button class="btn btn-primary btn-sm" id="popViewOutbreakBtn" style="width:100%;">
                            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            View Outbreak Dossier
                        </button>
                    </div>

                    <!-- Floating Zoom & Reset Controls -->
                    <div class="map-floating-controls">
                        <button class="map-control-btn" id="mapZoomInBtn" title="Zoom In" aria-label="Zoom in">+</button>
                        <button class="map-control-btn" id="mapZoomOutBtn" title="Zoom Out" aria-label="Zoom out">−</button>
                        <button class="map-control-btn" id="mapResetBtn" title="Reset View" aria-label="Reset map" style="font-size:11px;">↺</button>
                    </div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        const riskFilter = document.getElementById("mapRiskFilter");
        const diseaseFilter = document.getElementById("mapDiseaseFilter");
        const containmentToggle = document.getElementById("mapContainmentToggle");
        const closeBtn = document.getElementById("popCloseBtn");
        const viewOutbreakBtn = document.getElementById("popViewOutbreakBtn");
        const zoomInBtn = document.getElementById("mapZoomInBtn");
        const zoomOutBtn = document.getElementById("mapZoomOutBtn");
        const resetBtn = document.getElementById("mapResetBtn");

        if (riskFilter) {
            riskFilter.addEventListener("change", (e) => {
                this.options.selectedRisk = e.target.value;
                this.renderMarkers();
            });
        }

        if (diseaseFilter) {
            diseaseFilter.addEventListener("change", (e) => {
                this.options.selectedDisease = e.target.value;
                this.renderMarkers();
            });
        }

        if (containmentToggle) {
            containmentToggle.addEventListener("change", (e) => {
                this.options.showContainmentZones = e.target.checked;
                this.renderMarkers();
            });
        }

        if (closeBtn) {
            closeBtn.addEventListener("click", () => this.hidePopup());
        }

        if (viewOutbreakBtn) {
            viewOutbreakBtn.addEventListener("click", () => {
                if (this.activePopupMarkerId) {
                    const marker = this.markersData.find(m => m.id === this.activePopupMarkerId);
                    if (marker && typeof window.openOutbreakModal === "function") {
                        window.openOutbreakModal(marker.district);
                    }
                }
            });
        }

        if (zoomInBtn) {
            zoomInBtn.addEventListener("click", () => this.zoom(1.15));
        }
        if (zoomOutBtn) {
            zoomOutBtn.addEventListener("click", () => this.zoom(0.85));
        }
        if (resetBtn) {
            resetBtn.addEventListener("click", () => this.resetView());
        }
    }

    zoom(factor) {
        const svg = document.getElementById("mapSvgElement");
        if (!svg) return;
        const currentView = svg.getAttribute("viewBox").split(" ").map(Number);
        const newW = currentView[2] / factor;
        const newH = currentView[3] / factor;
        const newX = currentView[0] + (currentView[2] - newW) / 2;
        const newY = currentView[1] + (currentView[3] - newH) / 2;
        svg.setAttribute("viewBox", `${newX} ${newY} ${newW} ${newH}`);
    }

    resetView() {
        const svg = document.getElementById("mapSvgElement");
        if (svg) svg.setAttribute("viewBox", "0 0 800 520");
    }

    renderMarkers() {
        const overlay = document.getElementById("markersOverlayContainer");
        const ringsGroup = document.getElementById("containmentRingsGroup");
        if (!overlay || !ringsGroup) return;

        overlay.innerHTML = "";
        ringsGroup.innerHTML = "";

        const filtered = this.markersData.filter(m => {
            const matchRisk = (this.options.selectedRisk === "ALL" || m.risk === this.options.selectedRisk);
            const matchDisease = (this.options.selectedDisease === "ALL" || m.disease.includes(this.options.selectedDisease) || this.options.selectedDisease.includes(m.disease));
            return matchRisk && matchDisease;
        });

        filtered.forEach(marker => {
            // Render SVG Containment Zone Rings
            if (this.options.showContainmentZones) {
                const svgX = (marker.x / 100) * 800;
                const svgY = (marker.y / 100) * 520;
                const radiusPx = (marker.ringRadiusKm || 5) * 8.5;

                const gradId = marker.risk === "HIGH" ? "highRiskZoneGrad" :
                               marker.risk === "MEDIUM" ? "medRiskZoneGrad" : "ctrlRiskZoneGrad";

                const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                circle.setAttribute("cx", svgX);
                circle.setAttribute("cy", svgY);
                circle.setAttribute("r", radiusPx);
                circle.setAttribute("fill", `url(#${gradId})`);
                circle.setAttribute("stroke", marker.risk === "HIGH" ? "#dc2626" : marker.risk === "MEDIUM" ? "#ea580c" : "#059669");
                circle.setAttribute("stroke-width", "1.5");
                circle.setAttribute("stroke-dasharray", "3,3");
                circle.setAttribute("opacity", "0.85");
                ringsGroup.appendChild(circle);
            }

            // Render HTML Interactive Marker Pin
            const pin = document.createElement("div");
            pin.className = `map-marker-pin ${marker.riskClass}`;
            pin.style.left = `${marker.x}%`;
            pin.style.top = `${marker.y}%`;
            pin.style.pointerEvents = "auto";
            pin.setAttribute("data-id", marker.id);
            pin.setAttribute("title", `${marker.district} - ${marker.disease}`);

            pin.innerHTML = `
                <div class="marker-pulse-ring"></div>
                <div class="marker-core"></div>
            `;

            pin.addEventListener("click", (e) => {
                e.stopPropagation();
                this.showPopup(marker, pin);
            });

            overlay.appendChild(pin);
        });
    }

    showPopup(marker, pinElement) {
        this.activePopupMarkerId = marker.id;
        const popup = document.getElementById("mapMarkerPopup");
        if (!popup) return;

        document.getElementById("popDiseaseTitle").textContent = marker.disease;
        document.getElementById("popDistrictSub").textContent = `${marker.district} • ${marker.block}`;
        
        const riskBadge = document.getElementById("popRiskBadge");
        riskBadge.textContent = `${marker.risk} RISK`;
        riskBadge.className = `badge ${marker.risk === "HIGH" ? "badge-critical" : marker.risk === "MEDIUM" ? "badge-warning" : marker.risk === "SUSPECTED" ? "badge-attention" : "badge-controlled"}`;

        const statusBadge = document.getElementById("popStatusBadge");
        statusBadge.textContent = marker.status;
        statusBadge.className = `badge ${marker.status === "ACTIVE" ? "badge-active" : marker.status === "CONTAINED" ? "badge-controlled" : "badge-monitoring"}`;

        document.getElementById("popConfirmedCases").textContent = marker.confirmedCases;
        document.getElementById("popSuspectedCases").textContent = marker.suspectedCases;
        document.getElementById("popAffectedFarms").textContent = `${marker.affectedFarms} Units`;
        document.getElementById("popAnimalsAffected").textContent = `${marker.animalsAffected} Animals`;
        document.getElementById("popBioStatus").textContent = marker.containmentStatus;

        // Position popup near marker with bounds check
        const viewport = document.getElementById("mapViewport");
        const rect = viewport.getBoundingClientRect();
        
        let leftPx = (marker.x / 100) * rect.width + 12;
        let topPx = (marker.y / 100) * rect.height - 40;

        if (leftPx + 300 > rect.width) {
            leftPx = (marker.x / 100) * rect.width - 305;
        }
        if (topPx + 280 > rect.height) {
            topPx = rect.height - 290;
        }
        if (topPx < 10) topPx = 10;

        popup.style.left = `${leftPx}px`;
        popup.style.top = `${topPx}px`;
        popup.classList.add("active");
    }

    hidePopup() {
        const popup = document.getElementById("mapMarkerPopup");
        if (popup) popup.classList.remove("active");
        this.activePopupMarkerId = null;
    }
}

// Export for global browser use
if (typeof window !== "undefined") {
    window.LivestockDiseaseMap = LivestockDiseaseMap;
}
