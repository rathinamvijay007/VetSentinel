"""
Government Livestock Health Surveillance Database - Maharashtra State
Database Schema & Initialization with SQLite
"""

import sqlite3
import os
import json

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "livestock_health.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # 1. Outbreaks Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS outbreaks (
            id TEXT PRIMARY KEY,
            disease TEXT NOT NULL,
            state TEXT NOT NULL,
            district TEXT NOT NULL,
            block TEXT NOT NULL,
            cases INTEGER NOT NULL,
            suspected INTEGER NOT NULL,
            animals_affected INTEGER NOT NULL,
            risk TEXT NOT NULL,
            status TEXT NOT NULL,
            vet_officer TEXT NOT NULL,
            containment_zone TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # 2. Map Hotspot Markers Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS map_markers (
            id TEXT PRIMARY KEY,
            district TEXT NOT NULL,
            block TEXT NOT NULL,
            state TEXT NOT NULL,
            x REAL NOT NULL,
            y REAL NOT NULL,
            risk TEXT NOT NULL,
            risk_class TEXT NOT NULL,
            disease TEXT NOT NULL,
            status TEXT NOT NULL,
            confirmed_cases INTEGER NOT NULL,
            suspected_cases INTEGER NOT NULL,
            affected_farms INTEGER NOT NULL,
            animals_affected INTEGER NOT NULL,
            ring_radius_km INTEGER NOT NULL,
            containment_status TEXT NOT NULL
        )
    """)

    # 3. Actions Required Queue
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS actions_required (
            id TEXT PRIMARY KEY,
            severity TEXT NOT NULL,
            badge TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            target TEXT NOT NULL,
            button_text TEXT NOT NULL,
            action_type TEXT NOT NULL,
            is_completed INTEGER DEFAULT 0
        )
    """)

    # 4. Containment Zones
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS containment_zones (
            zone_id TEXT PRIMARY KEY,
            district TEXT NOT NULL,
            disease TEXT NOT NULL,
            infected_radius TEXT NOT NULL,
            surveillance_radius TEXT NOT NULL,
            buffer_radius TEXT NOT NULL,
            villages INTEGER NOT NULL,
            census INTEGER NOT NULL,
            checkposts INTEGER NOT NULL,
            status TEXT NOT NULL
        )
    """)

    # 5. Vaccine Inventory & Cold Storage
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS vaccine_inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            stock INTEGER NOT NULL,
            safety_threshold INTEGER NOT NULL,
            temp_celsius REAL NOT NULL,
            status TEXT NOT NULL
        )
    """)

    # 6. Vaccination Programs / Drives
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS vaccination_drives (
            id TEXT PRIMARY KEY,
            disease TEXT NOT NULL,
            target_doses INTEGER NOT NULL,
            completed_doses INTEGER NOT NULL,
            cold_chain_temp TEXT NOT NULL,
            status TEXT NOT NULL
        )
    """)

    # 7. Official Advisories & Early Warnings
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS advisories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            urgency TEXT NOT NULL,
            badge TEXT NOT NULL,
            title TEXT NOT NULL,
            english_text TEXT NOT NULL,
            tamil_text TEXT NOT NULL,
            target_districts TEXT NOT NULL,
            published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # 8. Veterinary Field Personnel & Squads
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS veterinary_personnel (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT NOT NULL UNIQUE,
            deployed INTEGER NOT NULL,
            total INTEGER NOT NULL
        )
    """)

    conn.commit()
    seed_initial_data(conn)
    conn.close()
    print("Maharashtra livestock database initialized and verified successfully.")

def seed_initial_data(conn):
    cursor = conn.cursor()

    # Clear old data if re-seeding
    cursor.execute("DELETE FROM outbreaks")
    cursor.execute("DELETE FROM map_markers")
    cursor.execute("DELETE FROM actions_required")
    cursor.execute("DELETE FROM containment_zones")
    cursor.execute("DELETE FROM vaccine_inventory")
    cursor.execute("DELETE FROM vaccination_drives")
    cursor.execute("DELETE FROM advisories")
    cursor.execute("DELETE FROM veterinary_personnel")

    # 1. Outbreaks for Maharashtra
    outbreaks = [
        ("OB-MH-021", "Lumpy Skin Disease", "Maharashtra", "Pune", "Baramati & Haveli", 28, 14, 512, "HIGH", "ACTIVE", "Dr. A. B. Deshmukh, DVO", "5 km Ring Quarantine"),
        ("OB-MH-020", "Foot & Mouth Disease", "Maharashtra", "Ahmednagar", "Sangamner & Rahata", 16, 9, 340, "HIGH", "ACTIVE", "Dr. S. K. Shinde", "6 km Buffer Zone"),
        ("OB-MH-019", "Brucellosis Surveillance", "Maharashtra", "Kolhapur", "Karveer & Hatkanangle", 7, 3, 115, "LOW", "MONITORING", "Dr. P. R. Patil", "2 km Surveillance"),
        ("OB-MH-018", "Anthrax Alert", "Maharashtra", "Satara", "Karad & Phaltan", 9, 4, 168, "HIGH", "CONTAINED", "Dr. M. V. Kadam", "3 km Bio-Safety"),
        ("OB-MH-017", "PPR (Goat Plague)", "Maharashtra", "Solapur", "Pandharpur & Malshiras", 18, 8, 245, "MEDIUM", "ACTIVE", "Dr. N. G. Gaikwad", "4 km Radius"),
        ("OB-MH-016", "Lumpy Skin Disease", "Maharashtra", "Nashik", "Malegaon & Niphad", 22, 11, 410, "HIGH", "ACTIVE", "Dr. R. T. Sonawane", "5 km Radius"),
        ("OB-MH-015", "Black Quarter (BQ)", "Maharashtra", "Chh. Sambhaji Nagar", "Paithan & Gangapur", 6, 2, 85, "CONTROLLED", "CONTROLLED", "Dr. V. M. Joshi", "2 km Buffer"),
        ("OB-MH-014", "Haemorrhagic Septicaemia", "Maharashtra", "Nagpur", "Umred & Katol", 12, 7, 192, "MEDIUM", "ACTIVE", "Dr. D. S. Wankhede", "4 km Ring")
    ]
    cursor.executemany("INSERT INTO outbreaks VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)", outbreaks)

    # 2. Map Hotspot Markers across Maharashtra (x, y % on SVG viewbox)
    markers = [
        ("LOC-PUN", "Pune", "Baramati & Haveli", "Maharashtra", 34.0, 52.0, "HIGH", "high-risk", "Lumpy Skin Disease", "ACTIVE", 28, 14, 11, 512, 5, "Level-3 Ring Containment Active"),
        ("LOC-AHM", "Ahmednagar", "Sangamner & Rahata", "Maharashtra", 38.0, 42.0, "HIGH", "high-risk", "Foot & Mouth Disease", "ACTIVE", 16, 9, 7, 340, 6, "Milking Cattle Quarantine"),
        ("LOC-NSK", "Nashik", "Malegaon & Niphad", "Maharashtra", 28.0, 32.0, "HIGH", "high-risk", "Lumpy Skin Disease", "ACTIVE", 22, 11, 9, 410, 5, "Vector Fogging Active"),
        ("LOC-SAT", "Satara", "Karad & Phaltan", "Maharashtra", 31.0, 64.0, "HIGH", "high-risk", "Anthrax Alert", "CONTAINED", 9, 4, 3, 168, 3, "Deep Burial Bio-Shield Active"),
        ("LOC-KOL", "Kolhapur", "Karveer & Hatkanangle", "Maharashtra", 28.0, 76.0, "LOW", "low-risk", "Brucellosis Surveillance", "MONITORING", 7, 3, 4, 115, 2, "Dairy Herd Serology Testing"),
        ("LOC-SOL", "Solapur", "Pandharpur & Malshiras", "Maharashtra", 48.0, 66.0, "MEDIUM", "medium-risk", "PPR (Goat Plague)", "ACTIVE", 18, 8, 8, 245, 4, "Weekly Livestock Market Banned"),
        ("LOC-CSN", "Chh. Sambhaji Nagar", "Paithan & Gangapur", "Maharashtra", 46.0, 36.0, "CONTROLLED", "controlled-risk", "Black Quarter (BQ)", "CONTROLLED", 6, 2, 2, 85, 2, "Post-Vaccination Inoculated"),
        ("LOC-LAT", "Latur", "Ausa & Nilanga", "Maharashtra", 56.0, 56.0, "SUSPECTED", "suspected-risk", "Lumpy Skin Disease", "SUSPECTED", 5, 12, 4, 110, 3, "Precautionary Surveillance Ring"),
        ("LOC-NGP", "Nagpur", "Umred & Katol", "Maharashtra", 82.0, 24.0, "MEDIUM", "medium-risk", "Haemorrhagic Septicaemia", "ACTIVE", 12, 7, 5, 192, 4, "Inter-District Checkpost Active")
    ]
    cursor.executemany("INSERT INTO map_markers VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", markers)

    # 3. Actions Required for Maharashtra
    actions = [
        ("ACT-01", "critical", "CRITICAL", "650 LSD vaccines required", "Baramati & Indapur Block, Pune — Urgent stock replenishment of Goat Pox homologous vaccine.", "Pune Central Veterinary Polyclinic", "Dispatch Stock", "dispatch_vaccines", 0),
        ("ACT-02", "warning", "WARNING", "4 villages require squad inspection", "Sangamner, Rahata, Shirdi — Suspected FMD vesicular oral lesions reported.", "Ahmednagar Rapid Squad #2", "Assign Squads", "assign_squads", 0),
        ("ACT-03", "critical", "CRITICAL", "3 mobile epidemic units needed", "Nashik-Malegaon livestock transit corridor checkpost.", "Malegaon Checkpost #1", "Deploy Teams", "deploy_teams", 0),
        ("ACT-04", "attention", "ATTENTION", "1 containment plan pending sign-off", "Solapur Cluster OB-MH-017 — 5km bio-security perimeter gazette awaiting approval.", "Solapur Collectorate", "Review & Sign", "review_plan", 0)
    ]
    cursor.executemany("INSERT INTO actions_required VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", actions)

    # 4. Containment Zones in Maharashtra
    zones = [
        ("CZ-MH-001", "Pune (Baramati)", "Lumpy Skin Disease", "1 km Infected Zone", "5 km Surveillance Ring", "10 km Buffer Zone", 18, 8420, 8, "STRICT CONTAINMENT"),
        ("CZ-MH-002", "Ahmednagar (Sangamner)", "Foot & Mouth Disease", "1 km Infected Zone", "6 km Surveillance Ring", "12 km Buffer Zone", 14, 6190, 5, "ACTIVE QUARANTINE"),
        ("CZ-MH-003", "Solapur (Pandharpur)", "PPR (Goat Plague)", "1 km Infected Zone", "4 km Surveillance Ring", "8 km Buffer Zone", 11, 4850, 4, "MARKET SHUTDOWN")
    ]
    cursor.executemany("INSERT INTO containment_zones VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", zones)

    # 5. Vaccine Inventory in Maharashtra State Depots (Pune Aundh Depot)
    vaccines = [
        ("LSD Goat Pox Strain (100-dose)", 6200, 3000, 4.1, "REORDER TRIGGERED"),
        ("FMD Polyvalent Oil Adjuvant (Raksha-Ovac)", 16800, 7000, 3.7, "HEALTHY"),
        ("Anthrax Spore Vaccine (Live)", 3400, 1500, 4.4, "HEALTHY"),
        ("HS & BQ Combined Vaccine", 8900, 4000, 4.0, "HEALTHY"),
        ("PPR Sungri-96 Vaccine (Sheep & Goat)", 5400, 2500, 3.9, "HEALTHY")
    ]
    cursor.executemany("INSERT INTO vaccine_inventory (name, stock, safety_threshold, temp_celsius, status) VALUES (?, ?, ?, ?, ?)", vaccines)

    # 6. Vaccination Drives in Maharashtra
    drives = [
        ("VAC-MH-LSD-Q3", "Lumpy Skin Disease (Goat Pox Strain)", 35000, 27300, "4.1°C (Optimal 2°C-8°C)", "IN PROGRESS"),
        ("VAC-MH-FMD-R6", "Foot & Mouth Disease (Polyvalent)", 55000, 48400, "3.7°C (Optimal)", "ON SCHEDULE"),
        ("VAC-MH-PPR-P2", "PPR Goat Plague Ring Immunization", 18000, 14220, "3.9°C (Optimal)", "IN PROGRESS")
    ]
    cursor.executemany("INSERT INTO vaccination_drives VALUES (?, ?, ?, ?, ?, ?)", drives)

    # 7. Official Advisories (English & Marathi)
    advisories = [
        (
            "CRITICAL",
            "CRITICAL",
            "पुणे, अहमदनगर व नाशिक जिल्ह्यांमध्ये लम्पी व लाळ-खुरकूत रोग नियंत्रणासाठी जनावरांच्या वाहतुकीवर तात्काळ बंदी",
            "Under Section 6 of The Prevention and Control of Infectious and Contagious Diseases in Animals Act 2009, movement of cattle and weekly livestock shandies within 10km of active clusters in Pune, Ahmednagar, and Nashik are strictly prohibited.",
            "पशुसंवर्धन विभाग, महाराष्ट्र शासन: संसर्गजन्य रोग प्रतिबंधक कायदा २००९ च्या कलम ६ अन्वये पुणे, अहमदनगर व नाशिक जिल्ह्यातील बाधित क्षेत्राच्या १० किमी परिसरात जनावरांची वाहतूक व आठवडे बाजार तात्काळ बंद करण्यात येत आहेत.",
            "Pune, Ahmednagar, Nashik, Satara, Solapur"
        ),
        (
            "HIGH",
            "WARNING",
            "कर्नाटक व गुजरात सीमावर्ती भागात आंतरराज्यीय पशु तपासणी नाके कार्यान्वित",
            "Mandatory disinfection tunnels and vaccination certification verification deployed at Kolhapur, Solapur, and Dhule inter-state transit checkposts.",
            "महाराष्ट्र-कर्नाटक व गुजरात सीमा भागातील सर्व तपासणी नाक्यांवर जनावरांच्या वाहनांची जंतुनाशक फवारणी व लसीकरण प्रमाणपत्र तपासणी सक्तीची करण्यात आली आहे.",
            "Kolhapur, Solapur, Sangli, Dhule"
        )
    ]
    cursor.executemany("INSERT INTO advisories (urgency, badge, title, english_text, tamil_text, target_districts) VALUES (?, ?, ?, ?, ?, ?)", advisories)

    # 8. Veterinary Personnel in Maharashtra
    personnel = [
        ("Livestock Development Officers (LDO / VAS)", 182, 190),
        ("Mobile Epidemic Containment Teams (MECT)", 22, 24),
        ("Livestock Supervisors / Paravets", 490, 520)
    ]
    cursor.executemany("INSERT INTO veterinary_personnel (role, deployed, total) VALUES (?, ?, ?)", personnel)

    conn.commit()

if __name__ == "__main__":
    init_db()
