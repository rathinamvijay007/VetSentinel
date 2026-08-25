const BackendAPI = {
    baseURL: (window.location.port === "8000" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") 
        ? "http://127.0.0.1:8000/api/government" 
        : "/api/government",

    async request(endpoint, options = {}) {
        try {
            const res = await fetch(`${this.baseURL}${endpoint}`, {
                headers: { "Content-Type": "application/json", ...(options.headers || {}) },
                ...options
            });
            if (!res.ok) throw new Error(`HTTP error ${res.status}`);
            return await res.json();
        } catch (err) {
            console.warn(`[BackendAPI] Fallback to local data for ${endpoint}:`, err.message);
            return null;
        }
    },

    getOverview() { return this.request("/command-center/overview"); },
    getOutbreakSummary() { return this.request("/command-center/outbreak-summary"); },
    getRecentOutbreaks(page = 1, pageSize = 10) { return this.request(`/command-center/recent-outbreaks?page=${page}&page_size=${pageSize}`); },
    getAlerts() { return this.request("/command-center/alerts"); },
    getTrends(days = 7) { return this.request(`/command-center/trends?days=${days}`); },
    getHeatmap() { return this.request("/heatmap"); },
    getHeatmapGeoJSON() { return this.request("/heatmap/geojson"); },
    getContainmentPlans() { return this.request("/containment/plans"); },
    createContainmentPlan(data) { return this.request("/containment/plans", { method: "POST", body: JSON.stringify(data) }); },
    getSyncStatus() { return this.request("/sync/status"); },
    triggerMockSync() { return this.request("/sync/mock-clinical", { method: "POST" }); }
};

document.addEventListener("DOMContentLoaded", () => {
    App.init();
});

const App = {
    currentView: "dashboard",
    mapInstance: null,
    fullMapInstance: null,
    trendChartInstance: null,
    outbreakTableData: [],
    unreadAlertCount: 4,

    init() {
        this.outbreakTableData = [...(window.MockData ? window.MockData.activeOutbreaksTable : [])];
        this.bindNavigation();
        this.bindGlobalActions();
        this.renderActiveOutbreaksTable();
        this.renderResponseProgress();
        this.renderRecentAlertsFeed();
        this.initDashboardComponents();
        this.bindActionRequiredHandlers();
        this.bindModalHandlers();
        this.bindSearch();
        this.bindNotifications();
        this.startSimulatedTelemetry();
        this.loadLiveBackendData();

        console.log("Government Livestock Health Command Center initialized with Live Backend API Integration.");
    },

    async loadLiveBackendData() {
        try {
            // 1. Fetch Executive Overview from FastAPI Backend
            const overview = await BackendAPI.getOverview();
            if (overview) {
                const totalOutbreaksEl = document.querySelector(".stat-card:nth-child(1) .stat-value");
                if (totalOutbreaksEl && overview.active_outbreaks !== undefined) {
                    totalOutbreaksEl.textContent = overview.active_outbreaks;
                }
                const affectedAnimalsEl = document.querySelector(".stat-card:nth-child(2) .stat-value");
                if (affectedAnimalsEl && overview.affected_animals !== undefined) {
                    affectedAnimalsEl.textContent = overview.affected_animals.toLocaleString();
                }
                const highRiskEl = document.querySelector(".stat-card:nth-child(3) .stat-value");
                if (highRiskEl && overview.high_risk_outbreaks !== undefined) {
                    highRiskEl.textContent = overview.high_risk_outbreaks + overview.critical_risk_outbreaks;
                }
                const containmentEl = document.querySelector(".stat-card:nth-child(4) .stat-value");
                if (containmentEl && overview.active_interventions !== undefined) {
                    containmentEl.textContent = overview.active_interventions;
                }
            }

            // 2. Fetch Recent Outbreaks from FastAPI Backend
            const recent = await BackendAPI.getRecentOutbreaks(1, 20);
            if (recent && recent.items && recent.items.length > 0) {
                this.outbreakTableData = recent.items.map((item, idx) => ({
                    id: item.outbreak_id,
                    disease: item.disease,
                    state: "Maharashtra",
                    district: item.district || "Pune",
                    block: "Surveillance Zone",
                    cases: item.confirmed_cases,
                    suspected: 0,
                    animalsAffected: item.affected_animals || 0,
                    risk: item.risk || "HIGH",
                    status: item.status || "ACTIVE",
                    containmentRing: "Active",
                    lastUpdated: item.created_at ? new Date(item.created_at).toLocaleTimeString() : "Just now"
                }));
                this.renderActiveOutbreaksTable();
            }

            // 3. Fetch Live Alerts from Backend
            const alerts = await BackendAPI.getAlerts();
            if (alerts && alerts.length > 0) {
                const feed = document.getElementById("recentAlertsFeed");
                if (feed) {
                    feed.innerHTML = alerts.slice(0, 4).map(a => `
                        <div class="alert-feed-item ${a.severity === 'CRITICAL' ? 'critical-pulse' : ''}" onclick="App.switchView('alerts')" style="cursor:pointer;">
                            <div class="alert-feed-icon ${a.severity === 'CRITICAL' ? 'icon-critical' : 'icon-warning'}">
                                ${a.severity === 'CRITICAL' ? '⚠️' : '⚡'}
                            </div>
                            <div class="alert-feed-content">
                                <div class="alert-feed-title">${a.title}</div>
                                <div class="alert-feed-desc">${a.message}</div>
                                <div class="alert-feed-meta">
                                    <span>📍 ${a.district || 'Surveillance Zone'}</span>
                                    <span>⏱️ ${new Date(a.created_at).toLocaleTimeString()}</span>
                                    <span class="badge ${a.severity === 'CRITICAL' ? 'badge-critical' : 'badge-warning'}">${a.severity}</span>
                                </div>
                            </div>
                        </div>
                    `).join('');
                }
            }
        } catch (e) {
            console.log("Backend offline or unreachable, running in resilient standalone mode.");
        }
    },

    // Navigation Between 9 Views
    bindNavigation() {
        const navItems = document.querySelectorAll(".sidebar-nav .nav-item[data-view]");
        navItems.forEach(item => {
            item.addEventListener("click", (e) => {
                e.preventDefault();
                const viewName = item.getAttribute("data-view");
                this.switchView(viewName);
            });
        });

        // Mobile Sidebar Toggle
        const mobileToggle = document.getElementById("mobileSidebarToggle");
        const sidebar = document.getElementById("sidebarElement");
        if (mobileToggle && sidebar) {
            mobileToggle.addEventListener("click", () => {
                sidebar.classList.toggle("mobile-open");
            });
        }
    },

    switchView(viewName) {
        this.currentView = viewName;

        // Update active class on nav items
        document.querySelectorAll(".sidebar-nav .nav-item").forEach(el => {
            if (el.getAttribute("data-view") === viewName) {
                el.classList.add("active");
            } else {
                el.classList.remove("active");
            }
        });

        // Hide all views, show selected
        document.querySelectorAll(".view-section").forEach(view => {
            view.classList.remove("active");
        });

        const targetView = document.getElementById(`view-${viewName}`);
        if (targetView) {
            targetView.classList.add("active");
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        // Lazy initialize or resize components when view activates
        if (viewName === "dashboard") {
            if (!this.mapInstance) {
                this.mapInstance = new LivestockDiseaseMap("dashboardDiseaseMap");
            }
            if (!this.trendChartInstance) {
                this.trendChartInstance = new DiseaseTrendChart("diseaseTrendChartContainer");
            }
        } else if (viewName === "disease-map") {
            if (!this.fullMapInstance) {
                this.fullMapInstance = new LivestockDiseaseMap("fullGisMapContainer", { initialZoom: 1.2 });
            }
        } else if (viewName === "outbreaks") {
            this.renderOutbreaksFullView();
        } else if (viewName === "containment") {
            this.renderContainmentView();
        } else if (viewName === "vaccination") {
            this.renderVaccinationView();
        } else if (viewName === "resources") {
            this.renderResourcesView();
        } else if (viewName === "reports") {
            this.renderReportsView();
        } else if (viewName === "alerts") {
            this.renderAlertsView();
        } else if (viewName === "data-sync") {
            this.renderDataSyncView();
        }

        // Close mobile sidebar if open
        const sidebar = document.getElementById("sidebarElement");
        if (sidebar) sidebar.classList.remove("mobile-open");
    },

    initDashboardComponents() {
        this.mapInstance = new LivestockDiseaseMap("dashboardDiseaseMap");
        this.trendChartInstance = new DiseaseTrendChart("diseaseTrendChartContainer");
    },

    // Active Outbreaks Table Rendering & Filtering
    renderActiveOutbreaksTable(filterQuery = "") {
        const tableBody = document.getElementById("activeOutbreaksTableBody");
        if (!tableBody) return;

        let list = this.outbreakTableData;
        if (filterQuery) {
            const q = filterQuery.toLowerCase();
            list = list.filter(item => 
                item.id.toLowerCase().includes(q) ||
                item.disease.toLowerCase().includes(q) ||
                item.district.toLowerCase().includes(q) ||
                item.state.toLowerCase().includes(q) ||
                item.risk.toLowerCase().includes(q)
            );
        }

        if (list.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align:center; padding:32px; color:var(--text-tertiary);">
                        <div style="font-size:24px; margin-bottom:8px;">🔍</div>
                        <div style="font-weight:600;">No matching disease outbreaks found</div>
                        <div style="font-size:12px;">Try adjusting search terms or risk criteria</div>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = list.map(item => `
            <tr onclick="App.openOutbreakModal('${item.district}', '${item.id}')" title="Click to view full outbreak dossier">
                <td><span class="outbreak-id-badge">${item.id}</span></td>
                <td class="disease-cell">${item.disease}</td>
                <td>${item.state}</td>
                <td><strong>${item.district}</strong> <span style="font-size:11px; color:var(--text-tertiary);">(${item.block})</span></td>
                <td><strong style="color:var(--risk-critical);">${item.cases}</strong> <span style="font-size:11px; color:var(--text-tertiary);">(+${item.suspected} susp.)</span></td>
                <td>${item.animalsAffected}</td>
                <td>
                    <span class="badge ${item.risk === 'HIGH' ? 'badge-critical' : item.risk === 'MEDIUM' ? 'badge-warning' : 'badge-attention'}">
                        ${item.risk}
                    </span>
                </td>
                <td>
                    <span class="badge ${item.status === 'ACTIVE' ? 'badge-active' : item.status === 'CONTAINED' ? 'badge-controlled' : 'badge-monitoring'}">
                        ${item.status}
                    </span>
                </td>
                <td>
                    <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); App.openOutbreakModal('${item.district}', '${item.id}')">
                        Inspect
                    </button>
                </td>
            </tr>
        `).join("");
    },

    // Government Response Progress Bars
    renderResponseProgress() {
        const container = document.getElementById("govResponseProgressContainer");
        if (!container || !window.MockData) return;

        const items = window.MockData.governmentResponseStatus;
        container.innerHTML = items.map(item => `
            <div class="status-progress-item">
                <div class="status-progress-labels">
                    <span class="status-progress-name">${item.label}</span>
                    <span class="status-progress-pct">${item.percentage}% <span style="font-size:10px; color:var(--text-tertiary); font-weight:normal;">(Target: ${item.target})</span></span>
                </div>
                <div class="gov-progress-track">
                    <div class="gov-progress-fill" style="width:${item.percentage}%; background-color:${item.percentage >= 80 ? 'var(--gov-green)' : item.percentage >= 70 ? 'var(--gov-green-dark)' : 'var(--risk-attention)'};"></div>
                </div>
                <div class="status-sub-note">${item.status}</div>
            </div>
        `).join("");
    },

    // Recent Government Alerts Feed
    renderRecentAlertsFeed() {
        const container = document.getElementById("recentAlertsFeedContainer");
        if (!container || !window.MockData) return;

        const alerts = window.MockData.recentAlerts;
        container.innerHTML = alerts.map(a => `
            <div class="alert-feed-card ${a.severity}" onclick="App.showAlertDetail('${a.id}')" style="cursor:pointer;">
                <div class="alert-card-top">
                    <span class="badge ${a.severity === 'critical' ? 'badge-critical' : a.severity === 'warning' ? 'badge-warning' : a.severity === 'resource' ? 'badge-attention' : 'badge-monitoring'}">
                        ${a.badge}
                    </span>
                    <span class="alert-time">${a.time}</span>
                </div>
                <div class="alert-title">${a.title}</div>
                <div class="alert-snippet">${a.message}</div>
                <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px; font-size:10.5px; color:var(--text-tertiary);">
                    <span>📍 ${a.location}</span>
                    <span style="font-weight:600; color:var(--gov-green-dark);">Acknowledge →</span>
                </div>
            </div>
        `).join("");
    },

    // Action Required Handlers
    bindActionRequiredHandlers() {
        const container = document.getElementById("actionRequiredItemsContainer");
        if (!container || !window.MockData) return;

        const actions = window.MockData.actionsRequired;
        container.innerHTML = actions.map(act => `
            <div class="action-item-row" id="action-row-${act.id}">
                <div class="action-item-left">
                    <div class="action-severity-bullet ${act.severity}"></div>
                    <div class="action-content-block">
                        <div class="action-item-headline">
                            <span>${act.title}</span>
                            <span class="badge ${act.severity === 'critical' ? 'badge-critical' : act.severity === 'warning' ? 'badge-warning' : 'badge-attention'}" style="font-size:9.5px; padding:1px 6px;">
                                ${act.badge}
                            </span>
                        </div>
                        <div class="action-item-desc">${act.description}</div>
                        <div style="font-size:10.5px; color:var(--text-tertiary); margin-top:3px; display:flex; gap:12px;">
                            <span>🏢 ${act.target}</span>
                            <span>⏱ ${act.timestamp}</span>
                        </div>
                    </div>
                </div>
                <div class="action-item-right">
                    <button class="btn ${act.severity === 'critical' ? 'btn-primary' : 'btn-secondary'} btn-sm" onclick="App.handleExecutiveAction('${act.id}', '${act.actionType}')">
                        ${act.buttonText} →
                    </button>
                </div>
            </div>
        `).join("");
    },

    handleExecutiveAction(actionId, actionType) {
        if (actionType === "dispatch_vaccines") {
            this.openVaccineRequisitionModal("Pollachi Central Veterinary Dispensary", 450);
        } else if (actionType === "assign_squads") {
            this.showToast("Paravet rapid response squads successfully assigned to Perur, Annur & Sulur blocks.", "success");
            this.markActionCompleted(actionId);
        } else if (actionType === "deploy_teams") {
            this.showToast("Mobile Epidemic Containment Units #3 and #4 deployed to Salem checkposts.", "success");
            this.markActionCompleted(actionId);
        } else if (actionType === "review_plan") {
            this.openContainmentApprovalModal();
        } else {
            this.showToast(`Action ${actionId} processed successfully by Surveillance Commissioner.`, "success");
            this.markActionCompleted(actionId);
        }
    },

    markActionCompleted(actionId) {
        const row = document.getElementById(`action-row-${actionId}`);
        if (row) {
            row.style.opacity = "0.5";
            row.style.background = "#f0fdf4";
            const btn = row.querySelector("button");
            if (btn) {
                btn.disabled = true;
                btn.textContent = "✓ Dispatched";
                btn.className = "btn btn-secondary btn-sm";
            }
        }

        // Decrement pending action counter in secondary stats
        const pendingBadge = document.getElementById("secStatPendingActions");
        if (pendingBadge) {
            const current = parseInt(pendingBadge.textContent, 10);
            if (current > 0) pendingBadge.textContent = current - 1;
        }
    },

    // Global Search Bar Handler
    bindSearch() {
        const headerSearch = document.getElementById("headerSearchInput");
        if (headerSearch) {
            headerSearch.addEventListener("input", (e) => {
                const q = e.target.value;
                this.renderActiveOutbreaksTable(q);
                if (this.currentView !== "dashboard" && this.currentView !== "outbreaks") {
                    this.switchView("outbreaks");
                }
            });
        }

        const tableSearchInput = document.getElementById("outbreakTableSearchInput");
        if (tableSearchInput) {
            tableSearchInput.addEventListener("input", (e) => {
                this.renderActiveOutbreaksTable(e.target.value);
            });
        }
    },

    // Notification Panel
    bindNotifications() {
        const notifBtn = document.getElementById("headerNotificationBtn");
        const drawer = document.getElementById("notificationDrawer");
        if (notifBtn && drawer) {
            notifBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                drawer.classList.toggle("active");
            });

            document.addEventListener("click", () => {
                drawer.classList.remove("active");
            });

            drawer.addEventListener("click", (e) => {
                e.stopPropagation();
            });
        }

        const markAllReadBtn = document.getElementById("drawerMarkAllReadBtn");
        if (markAllReadBtn) {
            markAllReadBtn.addEventListener("click", () => {
                const badge = document.getElementById("notificationCountBadge");
                if (badge) badge.style.display = "none";
                this.showToast("All government surveillance alerts marked as acknowledged.", "info");
                drawer.classList.remove("active");
            });
        }
    },

    // Quick Actions and Modals
    bindGlobalActions() {
        // Quick Action Buttons on Dashboard
        document.querySelectorAll("[data-quick-action]").forEach(btn => {
            btn.addEventListener("click", () => {
                const act = btn.getAttribute("data-quick-action");
                if (act === "view-map") this.switchView("disease-map");
                else if (act === "manage-outbreaks") this.switchView("outbreaks");
                else if (act === "plan-vaccination") this.openVaccineRequisitionModal();
                else if (act === "manage-resources") this.switchView("resources");
                else if (act === "create-advisory") this.openAdvisoryModal();
                else if (act === "generate-report") this.openGenerateReportModal();
            });
        });

        // District Switcher
        const distSelect = document.getElementById("headerDistrictSelect");
        if (distSelect) {
            distSelect.addEventListener("change", (e) => {
                const dist = e.target.value;
                document.getElementById("headerCurrentDistrict").textContent = dist === "ALL" ? "All Districts" : dist;
                this.showToast(`Surveillance view focused on ${dist === "ALL" ? "Tamil Nadu State Overview" : dist + " District"}.`, "info");
                this.renderActiveOutbreaksTable(dist === "ALL" ? "" : dist);
            });
        }
    },

    // =========================================================================
    // MODAL DIALOGS
    // =========================================================================

    bindModalHandlers() {
        // Close modal buttons
        document.querySelectorAll(".modal-close-btn, [data-modal-close]").forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("active"));
            });
        });

        // Close on backdrop click
        document.querySelectorAll(".modal-overlay").forEach(modal => {
            modal.addEventListener("click", (e) => {
                if (e.target === modal) {
                    modal.classList.remove("active");
                }
            });
        });
    },

    openOutbreakModal(districtName = "Coimbatore", outbreakId = "OB-021") {
        const modal = document.getElementById("outbreakDossierModal");
        if (!modal) return;

        const data = window.MockData.activeOutbreaksTable.find(o => o.id === outbreakId) || 
                     window.MockData.activeOutbreaksTable[0];

        document.getElementById("modalOutbreakId").textContent = data.id;
        document.getElementById("modalOutbreakDisease").textContent = data.disease;
        document.getElementById("modalOutbreakLocation").textContent = `${data.state} > ${data.district} District > ${data.block}`;
        document.getElementById("modalOutbreakCases").textContent = data.cases;
        document.getElementById("modalOutbreakSuspected").textContent = data.suspected;
        document.getElementById("modalOutbreakAffected").textContent = data.animalsAffected;
        document.getElementById("modalOutbreakVetOfficer").textContent = data.vetOfficer;
        document.getElementById("modalOutbreakContainment").textContent = data.containmentZone;
        document.getElementById("modalOutbreakReportDate").textContent = data.lastReported;

        modal.classList.add("active");
    },

    openAdvisoryModal() {
        const modal = document.getElementById("createAdvisoryModal");
        if (modal) modal.classList.add("active");
    },

    submitOfficialAdvisory() {
        const title = document.getElementById("advTitleInput").value;
        const urgency = document.getElementById("advUrgencySelect").value;
        if (!title) {
            alert("Please provide an advisory title.");
            return;
        }

        this.showToast(`Official Government Advisory published and broadcasted to 5 District Control Rooms.`, "success");
        document.getElementById("createAdvisoryModal").classList.remove("active");
    },

    openVaccineRequisitionModal(depotName = "Pollachi Central Veterinary Dispensary", quantity = 450) {
        const modal = document.getElementById("vaccineRequisitionModal");
        if (!modal) return;
        
        document.getElementById("reqDepotName").value = depotName;
        document.getElementById("reqDoseQuantity").value = quantity;
        modal.classList.add("active");
    },

    submitVaccineRequisition() {
        const depot = document.getElementById("reqDepotName").value;
        const qty = document.getElementById("reqDoseQuantity").value;
        
        this.showToast(`Dispatch Order Approved: ${qty} doses released to ${depot} under Cold-Chain Protocol.`, "success");
        document.getElementById("vaccineRequisitionModal").classList.remove("active");
        
        // Update vaccine required kpi
        const kpi = document.getElementById("secStatVaccinesRequired");
        if (kpi) kpi.textContent = "0 (Dispatched)";
    },

    openGenerateReportModal() {
        const modal = document.getElementById("generateReportModal");
        if (modal) modal.classList.add("active");
    },

    downloadReportSimulation(format = "PDF") {
        this.showToast(`Generating official ${format} Epidemiological Disease Surveillance Bulletin...`, "info");
        setTimeout(() => {
            this.showToast(`Official Government Report downloaded successfully.`, "success");
            document.getElementById("generateReportModal").classList.remove("active");
        }, 1200);
    },

    openContainmentApprovalModal() {
        this.showToast("Containment Zone Order GO(Ms) No. 249 signed and gazetted.", "success");
    },

    showAlertDetail(alertId) {
        const alert = window.MockData.recentAlerts.find(a => a.id === alertId);
        if (alert) {
            this.showToast(`Alert Acknowledged: ${alert.title}`, "info");
        }
    },

    // =========================================================================
    // FULL VIEWS RENDERING (Views 3 - 9)
    // =========================================================================

    renderOutbreaksFullView() {
        const container = document.getElementById("fullOutbreaksListContainer");
        if (!container) return;
        
        const list = window.MockData.activeOutbreaksTable;
        container.innerHTML = list.map(item => `
            <div class="card-panel" style="margin-bottom:12px; cursor:pointer;" onclick="App.openOutbreakModal('${item.district}', '${item.id}')">
                <div class="card-panel-header" style="padding:12px 18px;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span class="outbreak-id-badge">${item.id}</span>
                        <strong style="font-size:14px;">${item.disease}</strong>
                        <span class="badge ${item.risk === 'HIGH' ? 'badge-critical' : 'badge-warning'}">${item.risk} RISK</span>
                    </div>
                    <span class="badge ${item.status === 'ACTIVE' ? 'badge-active' : 'badge-controlled'}">${item.status}</span>
                </div>
                <div class="card-panel-body" style="padding:14px 18px; display:grid; grid-template-columns: repeat(4, 1fr); gap:12px; font-size:12px;">
                    <div><span style="color:var(--text-tertiary);">Location:</span> <strong>${item.district} (${item.block})</strong></div>
                    <div><span style="color:var(--text-tertiary);">Confirmed Cases:</span> <strong style="color:var(--risk-critical);">${item.cases}</strong></div>
                    <div><span style="color:var(--text-tertiary);">Animals at Risk:</span> <strong>${item.animalsAffected}</strong></div>
                    <div><span style="color:var(--text-tertiary);">Nodal Officer:</span> <strong>${item.vetOfficer}</strong></div>
                </div>
            </div>
        `).join("");
    },

    renderContainmentView() {
        const container = document.getElementById("containmentZonesListContainer");
        if (!container) return;

        const zones = window.MockData.containmentZones;
        container.innerHTML = zones.map(z => `
            <div class="card-panel" style="margin-bottom:16px;">
                <div class="card-panel-header" style="background:#f8fafc;">
                    <div class="panel-title-group">
                        <h3>${z.zoneId} — ${z.district}</h3>
                        <p>Disease: <strong>${z.disease}</strong> | Reference: ${z.orderReference}</p>
                    </div>
                    <span class="badge badge-critical">${z.status}</span>
                </div>
                <div class="card-panel-body" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:16px;">
                    <div style="background:#fef2f2; border:1px solid #fecaca; border-radius:6px; padding:12px;">
                        <div style="font-size:11px; font-weight:700; color:#991b1b; text-transform:uppercase;">🔴 Infected Zone (0-1 km)</div>
                        <div style="font-size:12px; margin-top:4px; font-weight:600;">${z.infectedZoneRadius}</div>
                        <div style="font-size:11px; color:#7f1d1d; margin-top:2px;">Complete animal quarantine & barrier gates</div>
                    </div>
                    <div style="background:#fff7ed; border:1px solid #fed7aa; border-radius:6px; padding:12px;">
                        <div style="font-size:11px; font-weight:700; color:#9a3412; text-transform:uppercase;">🟠 Surveillance Zone (1-5 km)</div>
                        <div style="font-size:12px; margin-top:4px; font-weight:600;">${z.surveillanceZoneRadius}</div>
                        <div style="font-size:11px; color:#7c2d12; margin-top:2px;">Intensive ring vaccination & serum sampling</div>
                    </div>
                    <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:6px; padding:12px;">
                        <div style="font-size:11px; font-weight:700; color:#166534; text-transform:uppercase;">🟢 Buffer Zone (5-10 km)</div>
                        <div style="font-size:12px; margin-top:4px; font-weight:600;">${z.bufferZoneRadius}</div>
                        <div style="font-size:11px; color:#14532d; margin-top:2px;">Disinfection of transport vehicles & cattle shandy ban</div>
                    </div>
                </div>
                <div style="padding:10px 18px; background:#f1f5f9; border-top:1px solid var(--border-color); display:flex; justify-content:space-between; font-size:11.5px;">
                    <span>Covering <strong>${z.villagesCovered} Villages</strong> (Census: ${z.livestockCensus} heads)</span>
                    <span><strong>${z.checkpostsErected} Police Checkposts</strong> | <strong>${z.disinfectantTeams} Disinfectant Squads</strong></span>
                </div>
            </div>
        `).join("");
    },

    renderVaccinationView() {
        const container = document.getElementById("vaccinationProgramsContainer");
        if (!container) return;

        const progs = window.MockData.vaccinationPrograms;
        container.innerHTML = progs.map(p => `
            <div class="card-panel" style="margin-bottom:14px;">
                <div class="card-panel-header">
                    <div>
                        <strong style="font-size:13.5px;">${p.programId}</strong> — ${p.disease}
                        <div style="font-size:11px; color:var(--text-tertiary);">Batch: ${p.allocatedBatches}</div>
                    </div>
                    <span class="badge badge-controlled">${p.status}</span>
                </div>
                <div class="card-panel-body">
                    <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
                        <span>Target: <strong>${p.vaccinatedSoFar.toLocaleString()} / ${p.targetPopulation.toLocaleString()} animals</strong></span>
                        <strong style="color:var(--gov-green);">${p.coveragePercent}% Completed</strong>
                    </div>
                    <div class="gov-progress-track" style="height:10px;">
                        <div class="gov-progress-fill" style="width:${p.coveragePercent}%;"></div>
                    </div>
                    <div style="display:flex; justify-content:space-between; margin-top:10px; font-size:11px; color:var(--text-secondary);">
                        <span>🌡 Cold Chain Telemetry: <strong style="color:#0284c7;">${p.coldChainStatus}</strong></span>
                        <span>Target Completion: <strong>${p.targetDate}</strong></span>
                    </div>
                </div>
            </div>
        `).join("");
    },

    renderResourcesView() {
        const container = document.getElementById("resourcesGridContainer");
        if (!container) return;

        const r = window.MockData.resourcesInventory;
        container.innerHTML = `
            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:16px;">
                <!-- Vaccines Inventory -->
                <div class="card-panel">
                    <div class="card-panel-header">
                        <h3>Vaccine Cold Storage Stock</h3>
                        <button class="btn btn-primary btn-sm" onclick="App.openVaccineRequisitionModal()">+ Requisition</button>
                    </div>
                    <div class="card-panel-body" style="padding:0;">
                        <table class="gov-data-table">
                            <thead><tr><th>Vaccine Type</th><th>Stock</th><th>Status</th></tr></thead>
                            <tbody>
                                ${r.vaccines.map(v => `
                                    <tr>
                                        <td><strong>${v.name}</strong><br><span style="font-size:10px; color:var(--text-tertiary);">${v.depot}</span></td>
                                        <td>${v.currentStock.toLocaleString()} doses</td>
                                        <td><span class="badge ${v.status === 'HEALTHY' ? 'badge-controlled' : 'badge-critical'}">${v.status}</span></td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Personnel Roster -->
                <div class="card-panel">
                    <div class="card-panel-header">
                        <h3>Field Veterinary Cadre Deployment</h3>
                    </div>
                    <div class="card-panel-body" style="padding:0;">
                        <table class="gov-data-table">
                            <thead><tr><th>Role</th><th>Deployed</th><th>Standby</th></tr></thead>
                            <tbody>
                                ${r.personnel.map(p => `
                                    <tr>
                                        <td><strong>${p.role}</strong></td>
                                        <td><span style="color:var(--gov-green); font-weight:700;">${p.deployed}</span> / ${p.sanctioned}</td>
                                        <td><span style="color:var(--text-secondary);">${p.onStandby}</span></td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
    },

    renderReportsView() {
        const container = document.getElementById("reportsLibraryContainer");
        if (!container) return;

        const reports = window.MockData.reportsLibrary;
        container.innerHTML = reports.map(rep => `
            <div class="card-panel" style="margin-bottom:12px;">
                <div class="card-panel-header">
                    <div>
                        <span class="outbreak-id-badge" style="margin-right:6px;">${rep.id}</span>
                        <strong style="font-size:13.5px;">${rep.title}</strong>
                        <div style="font-size:11px; color:var(--text-tertiary);">Published: ${rep.date} • Author: ${rep.author}</div>
                    </div>
                    <button class="btn btn-secondary btn-sm" onclick="App.downloadReportSimulation('${rep.format}')">
                        Download (${rep.fileSize})
                    </button>
                </div>
                <div class="card-panel-body" style="font-size:12px; color:var(--text-secondary);">
                    ${rep.summary}
                </div>
            </div>
        `).join("");
    },

    renderAlertsView() {
        const container = document.getElementById("alertsBroadcastContainer");
        if (!container) return;

        const advisories = window.MockData.governmentAdvisories;
        container.innerHTML = advisories.map(adv => `
            <div class="card-panel" style="margin-bottom:16px;">
                <div class="card-panel-header">
                    <div>
                        <span class="badge ${adv.urgency === 'CRITICAL' ? 'badge-critical' : 'badge-warning'}">${adv.urgency}</span>
                        <strong style="font-size:14px; margin-left:8px;">${adv.title}</strong>
                        <div style="font-size:11px; color:var(--text-tertiary); margin-top:2px;">Ref: ${adv.id} • Authorized by: ${adv.authorizedBy}</div>
                    </div>
                    <span class="badge badge-controlled">${adv.status}</span>
                </div>
                <div class="card-panel-body" style="display:flex; flex-direction:column; gap:10px;">
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:10px 12px; font-size:12px;">
                        <strong style="color:var(--text-primary);">English Order:</strong><br>
                        ${adv.bilingualText.en}
                    </div>
                    <div style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:6px; padding:10px 12px; font-size:12px; color:#14532d;">
                        <strong>தமிழ் ஆணை (Tamil Translation):</strong><br>
                        ${adv.bilingualText.ta}
                    </div>
                    <div style="font-size:11px; color:var(--text-tertiary);">
                        Target Districts: <strong>${adv.targetDistricts.join(", ")}</strong> • Valid Until: <strong>${adv.validUntil}</strong>
                    </div>
                </div>
            </div>
        `).join("");
    },

    renderDataSyncView() {
        const container = document.getElementById("dataSyncStatusContainer");
        if (!container) return;

        const gw = window.MockData.metadata.gatewayStatus;
        container.innerHTML = `
            <div class="card-panel">
                <div class="card-panel-header">
                    <h3>National Animal Disease Referral System (NADRS II) Gateway Telemetry</h3>
                    <button class="btn btn-primary btn-sm" onclick="App.triggerManualSync()">
                        🔄 Force Data Synchronization
                    </button>
                </div>
                <div class="card-panel-body" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:16px;">
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:14px;">
                        <div style="font-size:11px; font-weight:700; color:var(--text-tertiary); text-transform:uppercase;">Central Node</div>
                        <div style="font-family:var(--font-mono); font-size:14px; font-weight:700; color:var(--text-primary); margin-top:4px;">${gw.serverNode}</div>
                        <div style="font-size:11px; color:var(--gov-green); margin-top:2px;">● Online (${gw.latencyMs}ms latency)</div>
                    </div>
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:14px;">
                        <div style="font-size:11px; font-weight:700; color:var(--text-tertiary); text-transform:uppercase;">INAPH Database Sync</div>
                        <div style="font-family:var(--font-heading); font-size:14px; font-weight:700; color:var(--text-primary); margin-top:4px;">${gw.inaphSync}</div>
                        <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">Tagging & vaccination logs updated</div>
                    </div>
                    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:14px;">
                        <div style="font-size:11px; font-weight:700; color:var(--text-tertiary); text-transform:uppercase;">LIMS Diagnostic Sync</div>
                        <div style="font-family:var(--font-heading); font-size:14px; font-weight:700; color:var(--text-primary); margin-top:4px;">${gw.limsSync}</div>
                        <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">RT-PCR confirmation feeder active</div>
                    </div>
                </div>
            </div>
        `;
    },

    triggerManualSync() {
        this.showToast("Initiating handshakes with 142 rural veterinary dispensaries...", "info");
        setTimeout(() => {
            this.showToast("Synchronization complete. All 12 outbreak logs and cold-chain telemetry reconciled with NIC Cloud Node.", "success");
        }, 1500);
    },

    // Toast Notifications
    showToast(message, type = "info") {
        const container = document.getElementById("toastContainer");
        if (!container) return;

        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span>${type === 'success' ? '✓' : type === 'info' ? 'ℹ' : '⚠'}</span>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateX(100%)";
            toast.style.transition = "all 0.3s ease";
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    },

    // Live Telemetry Simulation Clock & Ticker
    startSimulatedTelemetry() {
        setInterval(() => {
            const now = new Date();
            const timeStr = now.toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const dateStr = "24 Aug 2026";
            const el = document.getElementById("headerLiveTimestamp");
            if (el) el.textContent = `${dateStr}, ${timeStr}`;
        }, 1000);
    }
};

// Global hooks for inline event handlers
window.App = App;
window.openOutbreakModal = (district, id) => App.openOutbreakModal(district, id);
window.openAdvisoryModal = () => App.openAdvisoryModal();
window.openVaccineRequisitionModal = () => App.openVaccineRequisitionModal();
window.openGenerateReportModal = () => App.openGenerateReportModal();
