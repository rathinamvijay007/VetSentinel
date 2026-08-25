/**
 * VetSentinel Government Command Center - React API Service Layer
 * Connects directly to FastAPI backend (/api/government/*) with seamless fallback
 */

const API_BASE = (typeof window !== "undefined" && (window.location.port === "8000" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"))
    ? "http://127.0.0.1:8000/api/government"
    : "/api/government";

export const apiClient = {
    async get(endpoint) {
        try {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                headers: { "Content-Type": "application/json" }
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            return await res.json();
        } catch (err) {
            console.warn(`[React API] GET ${endpoint} fallback:`, err.message);
            return null;
        }
    },

    async post(endpoint, data = {}) {
        try {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            return await res.json();
        } catch (err) {
            console.error(`[React API] POST ${endpoint} failed:`, err.message);
            return { success: false, error: err.message };
        }
    }
};

// High-Level Domain Endpoints
export const SurveillanceAPI = {
    getOverview: () => apiClient.get("/command-center/overview"),
    getOutbreakSummary: () => apiClient.get("/command-center/outbreak-summary"),
    getRecentOutbreaks: (page = 1, pageSize = 20) => apiClient.get(`/command-center/recent-outbreaks?page=${page}&page_size=${pageSize}`),
    getAlerts: () => apiClient.get("/command-center/alerts"),
    getTrends: (days = 7) => apiClient.get(`/command-center/trends?days=${days}`),
    getHeatmap: () => apiClient.get("/heatmap"),
    getHeatmapGeoJSON: () => apiClient.get("/heatmap/geojson"),
    getContainmentPlans: () => apiClient.get("/containment/plans"),
    createContainmentPlan: (data) => apiClient.post("/containment/plans", data),
    getSyncStatus: () => apiClient.get("/sync/status"),
    triggerMockSync: () => apiClient.post("/sync/mock-clinical"),
    publishAdvisory: (advisory) => apiClient.post("/command-center/alerts", advisory),
    requisitionVaccines: (data) => apiClient.post("/vaccinations/requisition", data)
};
