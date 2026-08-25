/**
 * SmartLivestock / VetSentinel - Government Livestock Health Command Center
 * Professional SVG Disease Trend Chart Component
 * Supports Confirmed, Suspected, and High-Risk Multi-Series Trends with Interactive Crosshairs
 */

class DiseaseTrendChart {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.options = Object.assign({
            timeframe: "7d", // "7d", "14d", "30d"
            showConfirmed: true,
            showSuspected: true,
            showHighRisk: true
        }, options);

        this.dataStore = window.MockData ? window.MockData.diseaseTrend7Days : {
            labels: ["18 Aug", "19 Aug", "20 Aug", "21 Aug", "22 Aug", "23 Aug", "24 Aug"],
            confirmedCases: [14, 18, 22, 29, 21, 28, 23],
            suspectedCases: [9, 12, 16, 19, 14, 15, 11],
            highRiskCases: [6, 8, 11, 15, 12, 16, 14]
        };

        this.init();
    }

    init() {
        if (!this.container) return;
        this.render();
    }

    render() {
        const d = this.dataStore;
        const width = 600;
        const height = 200;
        const padX = 40;
        const padY = 25;
        const plotW = width - padX * 2;
        const plotH = height - padY * 2;

        const maxVal = Math.max(...d.confirmedCases, ...d.suspectedCases, ...d.highRiskCases) + 5;
        const n = d.labels.length;

        const getX = (i) => padX + (i / (n - 1)) * plotW;
        const getY = (val) => height - padY - (val / maxVal) * plotH;

        // Build SVG paths for 3 series
        const makePath = (arr) => {
            return arr.map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`).join(' ');
        };

        const makeAreaPath = (arr) => {
            const line = makePath(arr);
            const lastX = getX(n - 1).toFixed(1);
            const firstX = getX(0).toFixed(1);
            const baseY = (height - padY).toFixed(1);
            return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`;
        };

        const confirmedPath = makePath(d.confirmedCases);
        const confirmedArea = makeAreaPath(d.confirmedCases);
        const suspectedPath = makePath(d.suspectedCases);
        const suspectedArea = makeAreaPath(d.suspectedCases);
        const highRiskPath = makePath(d.highRiskCases);

        // Generate grid lines
        let gridLinesSvg = "";
        for (let yStep = 0; yStep <= maxVal; yStep += 10) {
            const yPos = getY(yStep);
            gridLinesSvg += `
                <line x1="${padX}" y1="${yPos}" x2="${width - padX}" y2="${yPos}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3" />
                <text x="${padX - 8}" y="${yPos + 4}" font-size="10" fill="#94a3b8" text-anchor="end" font-family="Inter">${yStep}</text>
            `;
        }

        // Generate X labels
        let xLabelsSvg = "";
        d.labels.forEach((label, i) => {
            const xPos = getX(i);
            xLabelsSvg += `
                <text x="${xPos}" y="${height - 6}" font-size="10.5" fill="#64748b" text-anchor="middle" font-family="Inter" font-weight="${i === n-1 ? '700' : '500'}">${label}</text>
            `;
        });

        // Generate points for interactive hover
        let pointsSvg = "";
        d.labels.forEach((_, i) => {
            const xPos = getX(i);
            const yConf = getY(d.confirmedCases[i]);
            const ySusp = getY(d.suspectedCases[i]);
            const yHigh = getY(d.highRiskCases[i]);

            pointsSvg += `
                <g class="chart-point-column" data-index="${i}" style="cursor:pointer;">
                    <line class="hover-col-line" x1="${xPos}" y1="${padY}" x2="${xPos}" y2="${height - padY}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="2,2" opacity="0" />
                    <!-- Points -->
                    <circle cx="${xPos}" cy="${yConf}" r="4" fill="#0284c7" stroke="#ffffff" stroke-width="2" />
                    <circle cx="${xPos}" cy="${ySusp}" r="3.5" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5" />
                    <circle cx="${xPos}" cy="${yHigh}" r="3.5" fill="#dc2626" stroke="#ffffff" stroke-width="1.5" />
                    <!-- Transparent hover target rect -->
                    <rect x="${xPos - (plotW / n / 2)}" y="${padY}" width="${plotW / n}" height="${plotH}" fill="transparent" />
                </g>
            `;
        });

        this.container.innerHTML = `
            <div class="chart-legend-row">
                <span class="chart-legend-item"><span class="chart-legend-line confirmed"></span> Confirmed (${d.confirmedCases[n-1]})</span>
                <span class="chart-legend-item"><span class="chart-legend-line suspected"></span> Suspected (${d.suspectedCases[n-1]})</span>
                <span class="chart-legend-item"><span class="chart-legend-line highrisk"></span> High-Risk (${d.highRiskCases[n-1]})</span>
            </div>
            <div class="chart-viewport-wrapper">
                <svg class="chart-svg-container" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" id="trendChartSvg">
                    <defs>
                        <linearGradient id="confGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#0284c7" stop-opacity="0.25"/>
                            <stop offset="100%" stop-color="#0284c7" stop-opacity="0.0"/>
                        </linearGradient>
                        <linearGradient id="suspGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.18"/>
                            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.0"/>
                        </linearGradient>
                    </defs>

                    <!-- Grid Lines & Axes -->
                    ${gridLinesSvg}
                    ${xLabelsSvg}

                    <!-- Areas -->
                    <path d="${confirmedArea}" fill="url(#confGrad)" />
                    <path d="${suspectedArea}" fill="url(#suspGrad)" />

                    <!-- Lines -->
                    <path d="${confirmedPath}" fill="none" stroke="#0284c7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="${suspectedPath}" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    <path d="${highRiskPath}" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="4,3" stroke-linecap="round" stroke-linejoin="round" />

                    <!-- Points & Hover Groups -->
                    ${pointsSvg}
                </svg>

                <!-- Floating Tooltip -->
                <div id="chartTooltip" style="position:absolute; display:none; background:#0f172a; color:#fff; padding:6px 10px; border-radius:6px; font-size:11px; pointer-events:none; z-index:30; box-shadow:0 4px 12px rgba(0,0,0,0.2); border:1px solid #334155; transform:translate(-50%, -110%);">
                    <div id="tooltipDate" style="font-weight:700; color:#38bdf8; margin-bottom:3px; border-bottom:1px solid #334155; padding-bottom:2px;"></div>
                    <div style="display:flex; justify-content:space-between; gap:12px;"><span>Confirmed:</span> <strong id="tooltipConf" style="color:#38bdf8;"></strong></div>
                    <div style="display:flex; justify-content:space-between; gap:12px;"><span>Suspected:</span> <strong id="tooltipSusp" style="color:#fbbf24;"></strong></div>
                    <div style="display:flex; justify-content:space-between; gap:12px;"><span>High-Risk:</span> <strong id="tooltipHigh" style="color:#f87171;"></strong></div>
                </div>
            </div>
        `;

        this.bindHoverEvents();
    }

    bindHoverEvents() {
        const svg = document.getElementById("trendChartSvg");
        const tooltip = document.getElementById("chartTooltip");
        const d = this.dataStore;
        if (!svg || !tooltip) return;

        const columns = svg.querySelectorAll(".chart-point-column");
        columns.forEach(col => {
            col.addEventListener("mouseenter", () => {
                const idx = parseInt(col.getAttribute("data-index"), 10);
                const line = col.querySelector(".hover-col-line");
                if (line) line.setAttribute("opacity", "1");

                document.getElementById("tooltipDate").textContent = d.labels[idx];
                document.getElementById("tooltipConf").textContent = d.confirmedCases[idx];
                document.getElementById("tooltipSusp").textContent = d.suspectedCases[idx];
                document.getElementById("tooltipHigh").textContent = d.highRiskCases[idx];

                tooltip.style.display = "block";
            });

            col.addEventListener("mousemove", (e) => {
                const rect = this.container.getBoundingClientRect();
                tooltip.style.left = `${e.clientX - rect.left}px`;
                tooltip.style.top = `${e.clientY - rect.top}px`;
            });

            col.addEventListener("mouseleave", () => {
                const line = col.querySelector(".hover-col-line");
                if (line) line.setAttribute("opacity", "0");
                tooltip.style.display = "none";
            });
        });
    }
}

// Export for global browser use
if (typeof window !== "undefined") {
    window.DiseaseTrendChart = DiseaseTrendChart;
}
