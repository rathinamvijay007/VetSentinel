/**
 * SmartLivestock / VetSentinel - Government Livestock Health Command Center
 * Comprehensive Realistic Mock Data Store - Maharashtra State
 * Department of Animal Husbandry & Dairying, Govt. of Maharashtra
 */

const MockData = {
    metadata: {
        systemName: "Government Livestock Health Command Center",
        portalSubtitle: "National Animal Disease Surveillance Network (NADSN)",
        jurisdiction: {
            state: "Maharashtra",
            district: "Pune",
            nodalOfficer: "Dr. A. B. Deshmukh, IAS",
            designation: "Commissioner of Animal Husbandry, Govt. of Maharashtra",
            badgeId: "GOM-DAH-MH-0194",
            contactPhone: "1800-233-0418",
            lastUpdated: "25 Aug 2026, 09:00 AM"
        },
        gatewayStatus: {
            status: "Operational",
            serverNode: "NIC-DAHD-MH-SURV-07",
            latencyMs: 22,
            activeSockets: 418,
            lastSyncTimestamp: "25 Aug 2026, 09:00 AM",
            inaphSync: "Synchronized",
            limsSync: "Synchronized",
            nadrsBridge: "Active (Interval: 5m)"
        }
    },

    kpis: {
        activeOutbreaks: {
            value: 8,
            change: "+1 this week",
            trend: "up",
            status: "CRITICAL",
            subtext: "4 in containment phase, 4 under active ring vaccination"
        },
        highRiskDistricts: {
            value: 4,
            change: "Pune, Ahmednagar, Nashik, Satara",
            trend: "warning",
            status: "HIGH ALERT",
            subtext: "4 of 36 state districts currently categorized Level-3 / Level-4"
        },
        animalsAffected: {
            value: "2,067",
            change: "+142 in last 48h",
            trend: "up",
            status: "MONITORING",
            breakdown: {
                cattle: 1480,
                buffalo: 360,
                smallRuminants: 227
            }
        },
        vaccinationCoverage: {
            value: "81.7%",
            target: "85%",
            trend: "up",
            change: "+5.4% this month",
            status: "ON TRACK",
            subtext: "Ring vaccination radius: 5km around confirmed clusters"
        },
        secondaryStats: {
            confirmedCases: 118,
            suspectedCases: 58,
            vaccinesRequired: 650,
            pendingActions: 4
        }
    },

    actionsRequired: [
        {
            id: "ACT-01",
            severity: "critical",
            badge: "CRITICAL",
            title: "650 LSD vaccines required immediately",
            description: "Baramati Block, Pune — Urgent buffer stock replenishment of Goat Pox homologous LSD vaccine for ring immunization within 3km infected zone.",
            category: "Vaccine Supply",
            target: "Pune Central Veterinary Polyclinic",
            buttonText: "Dispatch Stock",
            actionType: "dispatch_vaccines",
            timestamp: "15 mins ago"
        },
        {
            id: "ACT-02",
            severity: "warning",
            badge: "WARNING",
            title: "4 villages require mandatory squad inspection",
            description: "Sangamner, Rahata, Shirdi — Suspected FMD vesicular oral lesions reported; clinical sample collection and RT-PCR dispatch pending.",
            category: "Field Squad",
            target: "Ahmednagar Rapid Squad #2",
            buttonText: "Assign Squads",
            actionType: "assign_squads",
            timestamp: "38 mins ago"
        },
        {
            id: "ACT-03",
            severity: "critical",
            badge: "CRITICAL",
            title: "3 mobile epidemic units needed",
            description: "Nashik-Malegaon livestock transit corridor checkpost.",
            category: "Field Deployment",
            target: "Malegaon Checkpost #1",
            buttonText: "Deploy Teams",
            actionType: "deploy_teams",
            timestamp: "1 hour ago"
        },
        {
            id: "ACT-04",
            severity: "attention",
            badge: "ATTENTION",
            title: "1 containment plan pending approval",
            description: "Solapur Cluster OB-MH-017 — 5km bio-security perimeter gazette awaiting sign-off.",
            category: "Gazetted Order",
            target: "Solapur Collectorate",
            buttonText: "Review & Sign",
            actionType: "review_plan",
            timestamp: "2 hours ago"
        }
    ],

    mapMarkers: [
        { id: "LOC-PUN", district: "Pune", block: "Baramati & Haveli", state: "Maharashtra", x: 34.0, y: 52.0, risk: "HIGH", riskClass: "high-risk", disease: "Lumpy Skin Disease", status: "ACTIVE", confirmedCases: 28, suspectedCases: 14, affectedFarms: 11, animalsAffected: 512, ringRadiusKm: 5, containmentStatus: "Level-3 Ring Containment Active" },
        { id: "LOC-AHM", district: "Ahmednagar", block: "Sangamner & Rahata", state: "Maharashtra", x: 38.0, y: 42.0, risk: "HIGH", riskClass: "high-risk", disease: "Foot & Mouth Disease", status: "ACTIVE", confirmedCases: 16, suspectedCases: 9, affectedFarms: 7, animalsAffected: 340, ringRadiusKm: 6, containmentStatus: "Milking Cattle Quarantine" },
        { id: "LOC-NSK", district: "Nashik", block: "Malegaon & Niphad", state: "Maharashtra", x: 28.0, y: 32.0, risk: "HIGH", riskClass: "high-risk", disease: "Lumpy Skin Disease", status: "ACTIVE", confirmedCases: 22, suspectedCases: 11, affectedFarms: 9, animalsAffected: 410, ringRadiusKm: 5, containmentStatus: "Vector Fogging Active" },
        { id: "LOC-SAT", district: "Satara", block: "Karad & Phaltan", state: "Maharashtra", x: 31.0, y: 64.0, risk: "HIGH", riskClass: "high-risk", disease: "Anthrax Alert", status: "CONTAINED", confirmedCases: 9, suspectedCases: 4, affectedFarms: 3, animalsAffected: 168, ringRadiusKm: 3, containmentStatus: "Deep Burial Bio-Shield Active" },
        { id: "LOC-KOL", district: "Kolhapur", block: "Karveer & Hatkanangle", state: "Maharashtra", x: 28.0, y: 76.0, risk: "LOW", riskClass: "low-risk", disease: "Brucellosis Surveillance", status: "MONITORING", confirmedCases: 7, suspectedCases: 3, affectedFarms: 4, animalsAffected: 115, ringRadiusKm: 2, containmentStatus: "Dairy Herd Serology Testing" },
        { id: "LOC-SOL", district: "Solapur", block: "Pandharpur & Malshiras", state: "Maharashtra", x: 48.0, y: 66.0, risk: "MEDIUM", riskClass: "medium-risk", disease: "PPR (Goat Plague)", status: "ACTIVE", confirmedCases: 18, suspectedCases: 8, affectedFarms: 8, animalsAffected: 245, ringRadiusKm: 4, containmentStatus: "Weekly Livestock Market Banned" },
        { id: "LOC-CSN", district: "Chh. Sambhaji Nagar", block: "Paithan & Gangapur", state: "Maharashtra", x: 46.0, y: 36.0, risk: "CONTROLLED", riskClass: "controlled-risk", disease: "Black Quarter (BQ)", status: "CONTROLLED", confirmedCases: 6, suspectedCases: 2, affectedFarms: 2, animalsAffected: 85, ringRadiusKm: 2, containmentStatus: "Post-Vaccination Inoculated" },
        { id: "LOC-LAT", district: "Latur", block: "Ausa & Nilanga", state: "Maharashtra", x: 56.0, y: 56.0, risk: "SUSPECTED", riskClass: "suspected-risk", disease: "Lumpy Skin Disease", status: "SUSPECTED", confirmedCases: 5, suspectedCases: 12, affectedFarms: 4, animalsAffected: 110, ringRadiusKm: 3, containmentStatus: "Precautionary Surveillance Ring" },
        { id: "LOC-NGP", district: "Nagpur", block: "Umred & Katol", state: "Maharashtra", x: 82.0, y: 24.0, risk: "MEDIUM", riskClass: "medium-risk", disease: "Haemorrhagic Septicaemia", status: "ACTIVE", confirmedCases: 12, suspectedCases: 7, affectedFarms: 5, animalsAffected: 192, ringRadiusKm: 4, containmentStatus: "Inter-District Checkpost Active" }
    ],

    activeOutbreaksTable: [
        { id: "OB-MH-021", disease: "Lumpy Skin Disease", state: "Maharashtra", district: "Pune", block: "Baramati", cases: 28, suspected: 14, animalsAffected: 512, risk: "HIGH", status: "ACTIVE", vetOfficer: "Dr. A. B. Deshmukh", containmentZone: "5 km Radius", lastReported: "25 Aug 2026, 08:30 AM" },
        { id: "OB-MH-020", disease: "Foot & Mouth Disease", state: "Maharashtra", district: "Ahmednagar", block: "Sangamner", cases: 16, suspected: 9, animalsAffected: 340, risk: "HIGH", status: "ACTIVE", vetOfficer: "Dr. S. K. Shinde", containmentZone: "6 km Buffer", lastReported: "25 Aug 2026, 08:45 AM" },
        { id: "OB-MH-019", disease: "Brucellosis Surveillance", state: "Maharashtra", district: "Kolhapur", block: "Karveer", cases: 7, suspected: 3, animalsAffected: 115, risk: "LOW", status: "MONITORING", vetOfficer: "Dr. P. R. Patil", containmentZone: "2 km Surveillance", lastReported: "24 Aug 2026, 04:30 PM" },
        { id: "OB-MH-018", disease: "Anthrax Alert", state: "Maharashtra", district: "Satara", block: "Karad", cases: 9, suspected: 4, animalsAffected: 168, risk: "HIGH", status: "CONTAINED", vetOfficer: "Dr. M. V. Kadam", containmentZone: "3 km Bio-Safety", lastReported: "25 Aug 2026, 07:15 AM" },
        { id: "OB-MH-017", disease: "PPR (Goat Plague)", state: "Maharashtra", district: "Solapur", block: "Pandharpur", cases: 18, suspected: 8, animalsAffected: 245, risk: "MEDIUM", status: "ACTIVE", vetOfficer: "Dr. N. G. Gaikwad", containmentZone: "4 km Radius", lastReported: "25 Aug 2026, 08:10 AM" },
        { id: "OB-MH-016", disease: "Lumpy Skin Disease", state: "Maharashtra", district: "Nashik", block: "Malegaon", cases: 22, suspected: 11, animalsAffected: 410, risk: "HIGH", status: "ACTIVE", vetOfficer: "Dr. R. T. Sonawane", containmentZone: "5 km Radius", lastReported: "25 Aug 2026, 06:50 AM" }
    ],

    containmentZones: [
        { zoneId: "CZ-MH-001", district: "Pune (Baramati)", disease: "Lumpy Skin Disease", infected: "1 km Infected Zone", surveillance: "5 km Surveillance Ring", buffer: "10 km Buffer Zone", villages: 18, census: 8420, checkposts: 8, status: "STRICT CONTAINMENT" },
        { zoneId: "CZ-MH-002", district: "Ahmednagar (Sangamner)", disease: "Foot & Mouth Disease", infected: "1 km Infected Zone", surveillance: "6 km Surveillance Ring", buffer: "12 km Buffer Zone", villages: 14, census: 6190, checkposts: 5, status: "ACTIVE QUARANTINE" },
        { zoneId: "CZ-MH-003", district: "Solapur (Pandharpur)", disease: "PPR (Goat Plague)", infected: "1 km Infected Zone", surveillance: "4 km Surveillance Ring", buffer: "8 km Buffer Zone", villages: 11, census: 4850, checkposts: 4, status: "MARKET SHUTDOWN" }
    ],

    vaccinationPrograms: [
        { id: "VAC-MH-LSD-Q3", disease: "Lumpy Skin Disease (Goat Pox Strain)", target: 35000, done: 27300, pct: 78, temp: "4.1°C (Optimal 2°C-8°C)", status: "IN PROGRESS" },
        { id: "VAC-MH-FMD-R6", disease: "Foot & Mouth Disease (Polyvalent)", target: 55000, done: 48400, pct: 88, temp: "3.7°C (Optimal)", status: "ON SCHEDULE" },
        { id: "VAC-MH-PPR-P2", disease: "PPR Goat Plague Ring Inoculation", target: 18000, done: 14220, pct: 79, temp: "3.9°C (Optimal)", status: "IN PROGRESS" }
    ],

    resources: {
        vaccines: [
            { name: "LSD Goat Pox Strain (100-dose)", stock: 6200, status: "REORDER TRIGGERED" },
            { name: "FMD Polyvalent Oil Adjuvant (Raksha-Ovac)", stock: 16800, status: "HEALTHY" },
            { name: "Anthrax Spore Vaccine (Live)", stock: 3400, status: "HEALTHY" },
            { name: "HS & BQ Combined Vaccine", stock: 8900, status: "HEALTHY" }
        ],
        personnel: [
            { role: "Livestock Development Officers (LDO / VAS)", deployed: 182, total: 190 },
            { role: "Mobile Epidemic Containment Teams (MECT)", deployed: 22, total: 24 },
            { role: "Livestock Supervisors / Paravets", deployed: 490, total: 520 }
        ]
    }
};

window.MockData = MockData;
