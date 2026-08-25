/**
 * SmartLivestock / VetSentinel - Government Livestock Health Command Center
 * Live Disease Surveillance & Spatial Risk Heatmap Component
 * Uses Leaflet, Leaflet.heat, OpenStreetMap tiles with regional detection & auto-fit
 */

const MAHARASHTRA_DISTRICT_COORDS = {
    "PUNE": { center: [18.5204, 73.8567], zoom: 10, name: "Pune (HQ & Polyclinic)", region: "Western Maharashtra" },
    "AHMEDNAGAR": { center: [19.5761, 74.2070], zoom: 10, name: "Ahmednagar (Sangamner)", region: "North Maharashtra" },
    "NASHIK": { center: [19.9975, 73.7898], zoom: 10, name: "Nashik (Dindori Dairy Belt)", region: "North Maharashtra" },
    "SATARA": { center: [17.2878, 74.1831], zoom: 10, name: "Satara (Karad Valley)", region: "Western Maharashtra" },
    "KOLHAPUR": { center: [16.7050, 74.2433], zoom: 10, name: "Kolhapur (Shirol Milk Belt)", region: "Southern Maharashtra" },
    "SOLAPUR": { center: [17.6775, 75.3278], zoom: 10, name: "Solapur (Pandharpur Zone)", region: "Southern Maharashtra" },
    "CHH. SAMBHAJINAGAR": { center: [19.8762, 75.3433], zoom: 10, name: "Chh. Sambhajinagar", region: "Marathwada" },
    "CHHATRAPATI SAMBHAJINAGAR": { center: [19.8762, 75.3433], zoom: 10, name: "Chh. Sambhajinagar", region: "Marathwada" },
    "LATUR": { center: [18.4088, 76.5604], zoom: 10, name: "Latur (Ausa Dairy Cluster)", region: "Marathwada" },
    "AMRAVATI": { center: [20.9374, 77.7796], zoom: 10, name: "Amravati (Cotton Belt)", region: "Vidarbha" },
    "NAGPUR": { center: [21.1458, 79.0882], zoom: 10, name: "Nagpur (Vidarbha Node)", region: "Vidarbha" }
};

class LivestockDiseaseMap {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = Object.assign({
            initialZoom: 7,
            center: [19.3, 75.8], // Central Maharashtra geographic center
            selectedRisk: "ALL",
            selectedDisease: "ALL",
            selectedDistrict: "ALL",
            searchQuery: "",
            showContainmentZones: true,
            showRegionLabels: true,
            mapMode: "HYBRID", // "HEATMAP", "CONTAINMENT", "PINS", "HYBRID"
            autoRefresh: true,
            refreshIntervalMs: 45000,
            onMarkerClick: null,
            apiEndpoint: "/api/disease-heatmap"
        }, options);

        this.markersData = [];
        this.leafletMap = null;
        this.heatLayer = null;
        this.bufferCirclesLayer = null;
        this.markersLayer = null;
        this.districtBoundaryLayer = null;
        this.activePopupMarkerId = null;
        this.isLoading = false;
        this.errorMsg = null;
        this.lastUpdated = null;
        this.refreshTimer = null;
        this.markerInstances = {};

        this.init();
    }

    init() {
        if (!this.container) return;
        this.renderMapStructure();
        this.bindEvents();
        this.initLeafletOrFallback();
        this.fetchLiveHeatmapData();

        if (this.options.autoRefresh) {
            this.refreshTimer = setInterval(() => {
                this.fetchLiveHeatmapData(true);
            }, this.options.refreshIntervalMs);
        }
    }

    destroy() {
        if (this.refreshTimer) {
            clearInterval(this.refreshTimer);
            this.refreshTimer = null;
        }
        if (this.leafletMap) {
            this.leafletMap.remove();
            this.leafletMap = null;
        }
    }

    renderMapStructure() {
        const timestampStr = this.lastUpdated || new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        this.container.innerHTML = `
            <div class="map-component-container">
                <!-- Map Toolbar -->
                <div class="map-controls-toolbar">
                    <div class="map-filters-group">
                        <div style="display:inline-flex; gap:4px; margin-right:4px;">
                            <button type="button" class="btn btn-sm btn-mode-toggle ${this.options.mapMode === 'HEATMAP' ? 'btn-primary' : 'btn-secondary'}" data-mode="HEATMAP" style="height:32px; padding:0 8px; font-size:11.5px;">🔥 Heatmap</button>
                            <button type="button" class="btn btn-sm btn-mode-toggle ${this.options.mapMode === 'HYBRID' ? 'btn-primary' : 'btn-secondary'}" data-mode="HYBRID" style="height:32px; padding:0 8px; font-size:11.5px;">🌐 Hybrid</button>
                            <button type="button" class="btn btn-sm btn-mode-toggle ${this.options.mapMode === 'CONTAINMENT' ? 'btn-primary' : 'btn-secondary'}" data-mode="CONTAINMENT" style="height:32px; padding:0 8px; font-size:11.5px;">⭕ Buffer Rings</button>
                        </div>

                        <!-- District Region Selector -->
                        <select id="mapDistrictFilter" class="filter-select" aria-label="Select Region / District" style="font-weight:600;">
                            <option value="ALL">📍 All Maharashtra Regions</option>
                            <option value="Pune">Pune (HQ & Polyclinic)</option>
                            <option value="Ahmednagar">Ahmednagar (Sangamner)</option>
                            <option value="Nashik">Nashik (Dindori Dairy)</option>
                            <option value="Satara">Satara (Karad Valley)</option>
                            <option value="Kolhapur">Kolhapur (Shirol Milk Belt)</option>
                            <option value="Solapur">Solapur (Pandharpur Zone)</option>
                            <option value="Chh. Sambhajinagar">Chh. Sambhajinagar</option>
                            <option value="Latur">Latur (Ausa Cluster)</option>
                            <option value="Amravati">Amravati (Cotton Belt)</option>
                            <option value="Nagpur">Nagpur (Vidarbha Node)</option>
                        </select>

                        <!-- Risk Filter -->
                        <select id="mapRiskFilter" class="filter-select" aria-label="Filter by Risk Level">
                            <option value="ALL">All Risk Levels</option>
                            <option value="HIGH">🔴 High Risk</option>
                            <option value="MEDIUM">🟠 Medium Risk</option>
                            <option value="SUSPECTED">🟡 Suspected</option>
                            <option value="CONTROLLED">🟢 Controlled</option>
                        </select>

                        <!-- Disease Filter -->
                        <select id="mapDiseaseFilter" class="filter-select" aria-label="Filter by Disease">
                            <option value="ALL">All Diseases</option>
                            <option value="Lumpy Skin Disease">Lumpy Skin Disease (LSD)</option>
                            <option value="Foot & Mouth Disease">Foot & Mouth Disease (FMD)</option>
                            <option value="Anthrax">Anthrax</option>
                            <option value="PPR">PPR (Goat Plague)</option>
                            <option value="Brucellosis">Brucellosis</option>
                            <option value="Black Quarter">Black Quarter (BQ)</option>
                            <option value="Haemorrhagic Septicaemia">Haemorrhagic Septicaemia</option>
                        </select>

                        <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:600; color:var(--text-secondary); cursor:pointer; margin-left:4px;">
                            <input type="checkbox" id="mapContainmentToggle" ${this.options.showContainmentZones ? 'checked' : ''} style="accent-color:var(--gov-green);">
                            5km Rings
                        </label>

                        <button id="mapRefreshBtn" class="btn btn-secondary btn-sm" title="Refresh Live Surveillance Data" style="height:32px; padding:0 8px; font-size:11.5px; display:inline-flex; align-items:center; gap:4px;">
                            <span id="mapRefreshSpinner">🔄</span> Refresh
                        </button>
                    </div>

                    <div class="map-legend-pills">
                        <span class="legend-pill" style="color:var(--text-secondary); font-weight:500;" id="mapLastUpdatedLabel">
                            Last Updated: <strong style="color:var(--text-primary);">${timestampStr}</strong>
                        </span>
                        <span class="legend-pill"><span class="legend-dot red"></span> High Risk</span>
                        <span class="legend-pill"><span class="legend-dot orange"></span> Medium Risk</span>
                        <span class="legend-pill"><span class="legend-dot yellow"></span> Suspected</span>
                        <span class="legend-pill"><span class="legend-dot green"></span> Controlled</span>
                    </div>
                </div>

                <!-- Map Viewport -->
                <div class="map-viewport" id="mapViewport_${this.container.id}" style="position:relative; width:100%; min-height:450px; height:100%;">
                    <!-- Status Alerts / Loading / Error -->
                    <div id="mapStatusOverlay_${this.container.id}" style="display:none;"></div>

                    <!-- Leaflet Tile & Heatmap Container -->
                    <div id="leafletMapHost_${this.container.id}" class="leaflet-map-container" style="width:100%; height:100%; min-height:450px;"></div>

                    <!-- Fallback SVG Canvas -->
                    <div id="svgFallbackHost_${this.container.id}" style="display:none; width:100%; height:100%;">
                        <svg class="map-svg-canvas" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid meet" id="mapSvgElement_${this.container.id}">
                            <defs>
                                <radialGradient id="highRiskZoneGrad_${this.container.id}" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stop-color="rgba(220, 38, 38, 0.45)"/>
                                    <stop offset="60%" stop-color="rgba(220, 38, 38, 0.18)"/>
                                    <stop offset="100%" stop-color="rgba(220, 38, 38, 0.0)"/>
                                </radialGradient>
                                <radialGradient id="medRiskZoneGrad_${this.container.id}" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stop-color="rgba(234, 88, 12, 0.4)"/>
                                    <stop offset="60%" stop-color="rgba(234, 88, 12, 0.15)"/>
                                    <stop offset="100%" stop-color="rgba(234, 88, 12, 0.0)"/>
                                </radialGradient>
                                <radialGradient id="ctrlRiskZoneGrad_${this.container.id}" cx="50%" cy="50%" r="50%">
                                    <stop offset="0%" stop-color="rgba(5, 150, 105, 0.35)"/>
                                    <stop offset="100%" stop-color="rgba(5, 150, 105, 0.0)"/>
                                </radialGradient>
                                <pattern id="gridPattern_${this.container.id}" width="40" height="40" patternUnits="userSpaceOnUse">
                                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e2e8f0" stroke-width="0.75" stroke-dasharray="2,2"/>
                                </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill="url(#gridPattern_${this.container.id})" />
                            <g id="districtLayersGroup_${this.container.id}">
                                <path class="district-polygon" data-name="Konkan" d="M 140 180 L 175 170 L 190 290 L 170 380 L 145 420 L 130 350 L 135 250 Z" style="fill:#f0f9ff; stroke:#38bdf8;" />
                                <path class="district-polygon" data-name="Nashik" d="M 175 170 L 260 120 L 370 125 L 360 210 L 250 220 L 185 220 Z" />
                                <path class="district-polygon" data-name="Pune" d="M 190 220 L 290 210 L 345 280 L 290 350 L 205 350 L 180 280 Z" style="fill:#e0f2fe; stroke:#2563eb; stroke-width:2;" />
                                <path class="district-polygon" data-name="Satara" d="M 180 280 L 205 350 L 290 350 L 280 400 L 195 400 L 170 340 Z" />
                                <path class="district-polygon" data-name="Kolhapur" d="M 170 380 L 220 350 L 280 370 L 270 450 L 195 450 L 150 420 Z" style="fill:#ecfdf5; stroke:#059669;" />
                                <path class="district-polygon" data-name="Solapur" d="M 290 320 L 380 300 L 440 370 L 360 430 L 280 370 Z" />
                                <path class="district-polygon" data-name="Marathwada" d="M 360 210 L 470 190 L 520 280 L 450 360 L 345 280 Z" />
                                <path class="district-polygon" data-name="Amravati" d="M 470 140 L 590 130 L 610 240 L 510 260 L 460 200 Z" />
                                <path class="district-polygon" data-name="Nagpur" d="M 590 130 L 730 110 L 760 190 L 680 270 L 600 240 Z" style="fill:#fef2f2; stroke:#f87171;" />
                            </g>
                            <g id="containmentRingsGroup_${this.container.id}"></g>
                        </svg>
                        <div id="markersOverlayContainer_${this.container.id}" style="position:absolute; top:0; left:0; width:100%; height:100%; pointer-events:none;"></div>
                    </div>

                    <!-- Floating Heatmap HUD Gradient Legend -->
                    <div class="map-hud-legend">
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <strong style="color:#f8fafc; font-size:11px;">🔥 DISEASE RISK HEAT DENSITY</strong>
                            <span style="font-size:10px; color:#38bdf8; font-weight:600;">Spatial Kernel</span>
                        </div>
                        <div class="map-hud-gradient-bar"></div>
                        <div style="display:flex; justify-content:space-between; font-size:9.5px; color:#94a3b8;">
                            <span>Low (0.2)</span>
                            <span>Moderate (0.5)</span>
                            <span>High (0.75)</span>
                            <span style="color:#f87171; font-weight:700;">Critical (1.0)</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    bindEvents() {
        const districtFilter = this.container.querySelector("#mapDistrictFilter");
        const riskFilter = this.container.querySelector("#mapRiskFilter");
        const diseaseFilter = this.container.querySelector("#mapDiseaseFilter");
        const containmentToggle = this.container.querySelector("#mapContainmentToggle");
        const refreshBtn = this.container.querySelector("#mapRefreshBtn");
        const modeButtons = this.container.querySelectorAll(".btn-mode-toggle");

        if (districtFilter) {
            districtFilter.value = this.options.selectedDistrict;
            districtFilter.addEventListener("change", (e) => {
                this.setDistrict(e.target.value);
            });
        }

        if (riskFilter) {
            riskFilter.value = this.options.selectedRisk;
            riskFilter.addEventListener("change", (e) => {
                this.options.selectedRisk = e.target.value;
                this.fetchLiveHeatmapData();
            });
        }

        if (diseaseFilter) {
            diseaseFilter.value = this.options.selectedDisease;
            diseaseFilter.addEventListener("change", (e) => {
                this.options.selectedDisease = e.target.value;
                this.fetchLiveHeatmapData();
            });
        }

        if (containmentToggle) {
            containmentToggle.addEventListener("change", (e) => {
                this.options.showContainmentZones = e.target.checked;
                this.renderLayers();
            });
        }

        if (refreshBtn) {
            refreshBtn.addEventListener("click", () => {
                this.fetchLiveHeatmapData();
            });
        }

        modeButtons.forEach(btn => {
            btn.addEventListener("click", (e) => {
                const mode = btn.getAttribute("data-mode");
                this.options.mapMode = mode;
                modeButtons.forEach(b => {
                    b.classList.remove("btn-primary");
                    b.classList.add("btn-secondary");
                });
                btn.classList.add("btn-primary");
                btn.classList.remove("btn-secondary");
                this.renderLayers();
            });
        });
    }

    setDistrict(districtName) {
        this.options.selectedDistrict = districtName || "ALL";
        const districtFilter = this.container.querySelector("#mapDistrictFilter");
        if (districtFilter && districtFilter.value !== this.options.selectedDistrict) {
            districtFilter.value = this.options.selectedDistrict;
        }

        if (this.options.selectedDistrict !== "ALL") {
            const key = this.options.selectedDistrict.toUpperCase();
            const coordInfo = MAHARASHTRA_DISTRICT_COORDS[key];
            if (coordInfo && this.leafletMap) {
                this.leafletMap.flyTo(coordInfo.center, coordInfo.zoom, { duration: 1.2 });
            }
        } else if (this.leafletMap && this.markersData.length > 0) {
            const bounds = L.latLngBounds([]);
            this.markersData.forEach(m => {
                if (m.latitude && m.longitude) bounds.extend([m.latitude, m.longitude]);
            });
            if (bounds.isValid()) {
                this.leafletMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 9 });
            }
        }

        this.renderLayers();
    }

    setSearchQuery(query) {
        this.options.searchQuery = (query || "").trim();
        this.renderLayers();
    }

    initLeafletOrFallback() {
        const leafletHost = this.container ? (this.container.querySelector('.leaflet-map-container') || document.getElementById(`leafletMapHost_${this.container.id}`)) : null;
        const svgHost = this.container ? (this.container.querySelector('.map-svg-canvas') || document.getElementById(`svgFallbackHost_${this.container.id}`)) : null;

        if (typeof window.L !== "undefined" && leafletHost) {
            try {
                if (this.leafletMap) {
                    this.leafletMap.remove();
                }

                this.leafletMap = L.map(leafletHost, {
                    center: this.options.center,
                    zoom: this.options.initialZoom,
                    zoomControl: false,
                    attributionControl: false
                });

                // Add zoom control to top-right
                L.control.zoom({ position: 'topright' }).addTo(this.leafletMap);

                // Add OpenStreetMap / CartoDB tiles
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    maxZoom: 19,
                    attribution: '© OpenStreetMap contributors'
                }).addTo(this.leafletMap);

                // Initialize Layer Groups
                this.districtBoundaryLayer = L.layerGroup().addTo(this.leafletMap);
                this.bufferCirclesLayer = L.layerGroup().addTo(this.leafletMap);
                this.markersLayer = L.layerGroup().addTo(this.leafletMap);

                setTimeout(() => {
                    if (this.leafletMap) this.leafletMap.invalidateSize();
                }, 200);

                return;
            } catch (err) {
                console.warn("[LivestockDiseaseMap] Leaflet initialization error, using SVG fallback:", err);
            }
        }

        // Fallback to SVG if Leaflet unavailable
        if (leafletHost) leafletHost.style.display = "none";
        if (svgHost) svgHost.style.display = "block";
    }

    async fetchLiveHeatmapData(isSilent = false) {
        if (!isSilent) {
            this.setLoading(true);
        }

        const spinner = this.container.querySelector("#mapRefreshSpinner");
        if (spinner) spinner.classList.add("map-spin-icon");

        const riskParam = this.options.selectedRisk !== "ALL" ? `risk_level=${encodeURIComponent(this.options.selectedRisk)}` : "";
        const diseaseParam = this.options.selectedDisease !== "ALL" ? `disease=${encodeURIComponent(this.options.selectedDisease)}` : "";
        const districtParam = this.options.selectedDistrict !== "ALL" ? `district=${encodeURIComponent(this.options.selectedDistrict)}` : "";
        const params = [riskParam, diseaseParam, districtParam].filter(Boolean).join("&");
        const url = `${this.options.apiEndpoint}${params ? '?' + params : ''}`;

        try {
            const res = await fetch(url, { headers: { "Accept": "application/json" } });
            if (!res.ok) {
                const fallbackRes = await fetch(`/api/government/heatmap${params ? '?' + params : ''}`);
                if (!fallbackRes.ok) throw new Error(`HTTP ${res.status}`);
                const fbData = await fallbackRes.json();
                this.handleDataSuccess(fbData);
            } else {
                const data = await res.json();
                this.handleDataSuccess(data);
            }
        } catch (err) {
            console.warn("[LivestockDiseaseMap] API fetch failed, using fallback:", err);
            this.handleDataError(err.message);
        } finally {
            if (spinner) spinner.classList.remove("map-spin-icon");
            this.setLoading(false);
        }
    }

    handleDataSuccess(payload) {
        let items = [];
        if (Array.isArray(payload)) {
            items = payload;
        } else if (payload && Array.isArray(payload.data)) {
            items = payload.data;
        } else if (payload && Array.isArray(payload.markers)) {
            items = payload.markers;
        } else if (payload && Array.isArray(payload.points)) {
            items = payload.points;
        }

        this.markersData = items;
        this.errorMsg = null;
        this.lastUpdated = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        
        const label = this.container.querySelector("#mapLastUpdatedLabel strong");
        if (label) label.textContent = this.lastUpdated;

        if (this.markersData.length === 0) {
            this.showStatusOverlay("empty", "ℹ️ No disease cases found for the selected filters.");
        } else {
            this.hideStatusOverlay();
        }

        this.renderLayers();

        if (this.leafletMap) {
            setTimeout(() => {
                if (this.leafletMap) {
                    this.leafletMap.invalidateSize();
                    if (this.markersData.length > 0 && this.options.selectedDistrict === "ALL") {
                        const bounds = L.latLngBounds([]);
                        this.markersData.forEach(m => {
                            if (m.latitude && m.longitude) bounds.extend([m.latitude, m.longitude]);
                        });
                        if (bounds.isValid()) {
                            this.leafletMap.fitBounds(bounds, { padding: [35, 35], maxZoom: 8 });
                        }
                    }
                }
            }, 150);
        }
    }

    handleDataError(msg) {
        // Fallback to local default data
        this.markersData = [
            { id: "LOC-PUN", district: "Pune", block: "Baramati & Haveli", state: "Maharashtra", latitude: 18.5204, longitude: 73.8567, confirmed_cases: 28, suspected_cases: 14, affected_animals: 512, risk: "HIGH", disease: "Lumpy Skin Disease", status: "ACTIVE", containment_status: "5km Ring Vaccination Active", ring_radius_km: 5 },
            { id: "LOC-AHM", district: "Ahmednagar", block: "Sangamner", state: "Maharashtra", latitude: 19.5761, longitude: 74.2070, confirmed_cases: 16, suspected_cases: 9, affected_animals: 340, risk: "HIGH", disease: "Foot & Mouth Disease", status: "ACTIVE", containment_status: "6km Buffer Zone", ring_radius_km: 6 },
            { id: "LOC-NSK", district: "Nashik", block: "Malegaon", state: "Maharashtra", latitude: 19.9975, longitude: 73.7898, confirmed_cases: 22, suspected_cases: 11, affected_animals: 410, risk: "HIGH", disease: "Lumpy Skin Disease", status: "ACTIVE", containment_status: "5km Radius", ring_radius_km: 5 },
            { id: "LOC-SAT", district: "Satara", block: "Karad", state: "Maharashtra", latitude: 17.2878, longitude: 74.1831, confirmed_cases: 9, suspected_cases: 4, affected_animals: 168, risk: "HIGH", disease: "Anthrax Alert", status: "CONTAINED", containment_status: "3km Bio-Safety", ring_radius_km: 3 },
            { id: "LOC-KOL", district: "Kolhapur", block: "Karveer", state: "Maharashtra", latitude: 16.7050, longitude: 74.2433, confirmed_cases: 7, suspected_cases: 3, affected_animals: 115, risk: "LOW", disease: "Brucellosis Surveillance", status: "MONITORING", containment_status: "2km Surveillance", ring_radius_km: 2 },
            { id: "LOC-SOL", district: "Solapur", block: "Pandharpur", state: "Maharashtra", latitude: 17.6775, longitude: 75.3278, confirmed_cases: 18, suspected_cases: 8, affected_animals: 245, risk: "MEDIUM", disease: "PPR (Goat Plague)", status: "ACTIVE", containment_status: "4km Radius", ring_radius_km: 4 },
            { id: "LOC-CSN", district: "Chh. Sambhajinagar", block: "Paithan", state: "Maharashtra", latitude: 19.8762, longitude: 75.3433, confirmed_cases: 6, suspected_cases: 2, affected_animals: 85, risk: "CONTROLLED", disease: "Black Quarter (BQ)", status: "CONTROLLED", containment_status: "2km Buffer", ring_radius_km: 2 },
            { id: "LOC-LAT", district: "Latur", block: "Ausa", state: "Maharashtra", latitude: 18.4088, longitude: 76.5604, confirmed_cases: 5, suspected_cases: 12, affected_animals: 110, risk: "SUSPECTED", disease: "Lumpy Skin Disease", status: "SUSPECTED", containment_status: "3km Surveillance", ring_radius_km: 3 },
            { id: "LOC-NGP", district: "Nagpur", block: "Umred", state: "Maharashtra", latitude: 21.1458, longitude: 79.0882, confirmed_cases: 12, suspected_cases: 7, affected_animals: 192, risk: "MEDIUM", disease: "Haemorrhagic Septicaemia", status: "ACTIVE", containment_status: "4km Ring", ring_radius_km: 4 },
            { id: "LOC-AMR", district: "Amravati", block: "Achalpur", state: "Maharashtra", latitude: 20.9374, longitude: 77.7796, confirmed_cases: 4, suspected_cases: 2, affected_animals: 60, risk: "CONTROLLED", disease: "Lumpy Skin Disease", status: "CONTROLLED", containment_status: "3km Ring", ring_radius_km: 3 }
        ];
        this.renderLayers();
    }

    setLoading(loading) {
        this.isLoading = loading;
        if (loading) {
            this.showStatusOverlay("loading", "🔄 Loading disease surveillance data...");
        } else if (!this.errorMsg && this.markersData.length > 0) {
            this.hideStatusOverlay();
        }
    }

    showStatusOverlay(type, html) {
        const overlay = document.getElementById(`mapStatusOverlay_${this.container.id}`);
        if (!overlay) return;
        overlay.className = `map-status-overlay ${type}`;
        overlay.innerHTML = html;
        overlay.style.display = "flex";
    }

    hideStatusOverlay() {
        const overlay = document.getElementById(`mapStatusOverlay_${this.container.id}`);
        if (overlay) overlay.style.display = "none";
    }

    renderLayers() {
        if (this.leafletMap && typeof window.L !== "undefined") {
            this.renderLeafletLayers();
        } else {
            this.renderSvgFallbackLayers();
        }
    }

    renderLeafletLayers() {
        if (!this.leafletMap) return;

        // Clear existing dynamic layers
        if (this.heatLayer) {
            this.leafletMap.removeLayer(this.heatLayer);
            this.heatLayer = null;
        }
        if (this.districtBoundaryLayer) {
            this.districtBoundaryLayer.clearLayers();
        }
        if (this.bufferCirclesLayer) {
            this.bufferCirclesLayer.clearLayers();
        }
        if (this.markersLayer) {
            this.markersLayer.clearLayers();
        }
        this.markerInstances = {};

        const mode = this.options.mapMode;
        const showHeat = (mode === "HEATMAP" || mode === "HYBRID");
        const showPins = (mode === "PINS" || mode === "HYBRID" || mode === "CONTAINMENT");
        const showBuffers = this.options.showContainmentZones || (mode === "CONTAINMENT");

        const heatPoints = [];
        const bounds = L.latLngBounds([]);

        const selectedDist = (this.options.selectedDistrict || "ALL").toUpperCase();
        const searchQ = (this.options.searchQuery || "").toLowerCase();

        const filtered = this.markersData.filter(item => {
            const dist = (item.district || "").toUpperCase();
            const disease = (item.disease || "").toLowerCase();
            const block = (item.block || "").toLowerCase();
            const id = (item.id || "").toLowerCase();

            if (selectedDist !== "ALL" && !dist.includes(selectedDist)) {
                return false;
            }
            if (searchQ) {
                const matches = disease.includes(searchQ) || dist.toLowerCase().includes(searchQ) || block.includes(searchQ) || id.includes(searchQ);
                if (!matches) return false;
            }
            return true;
        });

        filtered.forEach(item => {
            const lat = Number(item.latitude || item.lat || 18.5204);
            const lng = Number(item.longitude || item.lng || 73.8567);
            if (isNaN(lat) || isNaN(lng)) return;

            bounds.extend([lat, lng]);

            const confirmedCases = item.confirmed_cases !== undefined ? item.confirmed_cases : (item.cases || item.case_count || 10);
            const suspectedCases = item.suspected_cases !== undefined ? item.suspected_cases : Math.round(confirmedCases * 0.4);
            const affectedAnimals = item.affected_animals || item.animals_affected || (confirmedCases * 15);
            const risk = (item.risk || item.risk_level || "HIGH").toUpperCase();
            const disease = item.disease || "Lumpy Skin Disease";
            const district = item.district || "Pune";
            const block = item.block || "Surveillance Zone";
            const containmentStatus = item.containment_status || "5km Ring Vaccination Active";

            // Calculate Heat Intensity (0.2 to 1.0)
            let intensity = item.intensity;
            if (intensity === undefined) {
                const baseWeight = (risk === "HIGH" || risk === "CRITICAL") ? 0.90 :
                                   risk === "MEDIUM" ? 0.65 :
                                   risk === "SUSPECTED" ? 0.45 : 0.25;
                intensity = Math.min(1.0, Math.max(0.2, baseWeight + (confirmedCases / 50) * 0.1));
            }

            heatPoints.push([lat, lng, intensity]);

            // 1. Render Regional Highlight & 5km Buffer Circles
            if (showBuffers) {
                const radiusMeters = (item.ring_radius_km || 5) * 1000;
                const circleColor = (risk === "HIGH" || risk === "CRITICAL") ? "#dc2626" :
                                    risk === "MEDIUM" ? "#ea580c" :
                                    risk === "SUSPECTED" ? "#d97706" : "#059669";

                const circle = L.circle([lat, lng], {
                    radius: radiusMeters,
                    color: circleColor,
                    weight: 1.5,
                    dashArray: '4, 4',
                    fillColor: circleColor,
                    fillOpacity: 0.14
                });
                this.bufferCirclesLayer.addLayer(circle);
            }

            // 2. Render Interactive Outbreak Marker Pins
            if (showPins) {
                const riskClass = (risk === "HIGH" || risk === "CRITICAL") ? "high-risk" :
                                  risk === "MEDIUM" ? "medium-risk" :
                                  risk === "SUSPECTED" ? "suspected-risk" : "controlled-risk";

                const markerIcon = L.divIcon({
                    className: 'leaflet-custom-marker',
                    html: `
                        <div class="map-marker-pin ${riskClass}" style="position:relative; width:22px; height:22px;">
                            <div class="marker-pulse-ring"></div>
                            <div class="marker-core"></div>
                        </div>
                    `,
                    iconSize: [22, 22],
                    iconAnchor: [11, 11]
                });

                const marker = L.marker([lat, lng], { icon: markerIcon });

                // Rich Outbreak Popup Card
                const popupContent = `
                    <div style="font-family:var(--font-sans, sans-serif); min-width:260px;">
                        <div class="popup-header" style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px; border-bottom:1px solid #e2e8f0; padding-bottom:6px;">
                            <div>
                                <div style="font-size:14px; font-weight:700; color:#0f172a;">${disease}</div>
                                <div style="font-size:11.5px; color:#64748b;">📍 ${district} • ${block}</div>
                            </div>
                        </div>
                        <div style="display:flex; gap:6px; margin-bottom:8px;">
                            <span class="badge ${risk === 'HIGH' || risk === 'CRITICAL' ? 'badge-critical' : risk === 'MEDIUM' ? 'badge-warning' : 'badge-attention'}" style="font-size:9.5px;">${risk} RISK</span>
                            <span class="badge badge-active" style="font-size:9.5px;">ACTIVE OUTBREAK</span>
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">
                            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
                                <div style="font-size:9.5px; color:#64748b; font-weight:600; text-transform:uppercase;">Confirmed</div>
                                <div style="font-size:13px; font-weight:700; color:#dc2626;">${confirmedCases} cases</div>
                            </div>
                            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
                                <div style="font-size:9.5px; color:#64748b; font-weight:600; text-transform:uppercase;">Suspected</div>
                                <div style="font-size:13px; font-weight:700; color:#ea580c;">${suspectedCases} cases</div>
                            </div>
                            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
                                <div style="font-size:9.5px; color:#64748b; font-weight:600; text-transform:uppercase;">Herds Affected</div>
                                <div style="font-size:13px; font-weight:700; color:#1e293b;">${affectedAnimals} animals</div>
                            </div>
                            <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:4px; padding:5px 8px;">
                                <div style="font-size:9.5px; color:#64748b; font-weight:600; text-transform:uppercase;">Heat Density</div>
                                <div style="font-size:13px; font-weight:700; color:#2563eb;">${Math.round(intensity * 100)}%</div>
                            </div>
                        </div>
                        <div style="font-size:11px; color:#475569; background:#f1f5f9; border-radius:4px; padding:6px 8px; margin-bottom:8px;">
                            <strong>Bio-Security:</strong> ${containmentStatus}
                        </div>
                        <button class="btn btn-primary btn-sm" style="width:100%; font-size:11.5px; height:28px;" onclick="if(window.openOutbreakModal){ window.openOutbreakModal('${district}'); }">
                            View Outbreak Dossier →
                        </button>
                    </div>
                `;

                marker.bindPopup(popupContent, { maxWidth: 320 });

                // Add permanent region tag on map for clarity
                marker.bindTooltip(`<b>${district}</b>: ${confirmedCases} cases (${disease})`, {
                    permanent: false,
                    direction: 'top',
                    className: 'map-region-tooltip'
                });

                this.markersLayer.addLayer(marker);
                this.markerInstances[district.toUpperCase()] = marker;
            }
        });

        // 3. Render Leaflet.heat Layer
        if (showHeat && heatPoints.length > 0 && typeof L.heatLayer === "function") {
            this.heatLayer = L.heatLayer(heatPoints, {
                radius: 38,
                blur: 24,
                maxZoom: 10,
                max: 1.0,
                minOpacity: 0.35,
                gradient: {
                    0.2: '#10b981',
                    0.45: '#f59e0b',
                    0.7: '#ea580c',
                    1.0: '#dc2626'
                }
            }).addTo(this.leafletMap);
        }
    }

    renderSvgFallbackLayers() {
        const overlay = document.getElementById(`markersOverlayContainer_${this.container.id}`);
        const ringsGroup = document.getElementById(`containmentRingsGroup_${this.container.id}`);
        if (!overlay || !ringsGroup) return;

        overlay.innerHTML = "";
        ringsGroup.innerHTML = "";

        const filtered = this.markersData;

        filtered.forEach(marker => {
            const x = marker.x || 50;
            const y = marker.y || 50;
            const risk = (marker.risk || "HIGH").toUpperCase();

            // Render SVG Containment Zone Rings
            if (this.options.showContainmentZones) {
                const svgX = (x / 100) * 800;
                const svgY = (y / 100) * 520;
                const radiusPx = (marker.ring_radius_km || 5) * 8.5;

                const gradId = risk === "HIGH" ? `highRiskZoneGrad_${this.container.id}` :
                               risk === "MEDIUM" ? `medRiskZoneGrad_${this.container.id}` : `ctrlRiskZoneGrad_${this.container.id}`;

                const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                circle.setAttribute("cx", svgX);
                circle.setAttribute("cy", svgY);
                circle.setAttribute("r", radiusPx);
                circle.setAttribute("fill", `url(#${gradId})`);
                circle.setAttribute("stroke", risk === "HIGH" ? "#dc2626" : risk === "MEDIUM" ? "#ea580c" : "#059669");
                circle.setAttribute("stroke-width", "1.5");
                circle.setAttribute("stroke-dasharray", "3,3");
                ringsGroup.appendChild(circle);
            }

            // Render HTML Pin
            const pin = document.createElement("div");
            pin.className = `map-marker-pin ${risk === 'HIGH' ? 'high-risk' : risk === 'MEDIUM' ? 'medium-risk' : 'controlled-risk'}`;
            pin.style.left = `${x}%`;
            pin.style.top = `${y}%`;
            pin.style.pointerEvents = "auto";
            pin.innerHTML = `<div class="marker-pulse-ring"></div><div class="marker-core"></div>`;
            overlay.appendChild(pin);
        });
    }
}

// Export for browser
if (typeof window !== "undefined") {
    window.LivestockDiseaseMap = LivestockDiseaseMap;
}
