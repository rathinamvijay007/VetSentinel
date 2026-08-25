"""
Government Livestock Health Surveillance Database - PostgreSQL & SQLite Hybrid Engine
Supports PostgreSQL (Production / Primary) and SQLite (Local Development Fallback)
"""

import os
import sys
from dotenv import load_dotenv

load_dotenv()

# Database URLs from environment
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://postgres:postgres@localhost:5432/vetsentinel")
DATABASE_URL_SYNC = os.getenv("DATABASE_URL_SYNC", "postgresql://postgres:postgres@localhost:5432/vetsentinel")
SQLITE_DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "livestock_health.db")

def get_postgres_connection_params():
    """Extract PostgreSQL connection dictionary from environment or connection string."""
    user = os.getenv("POSTGRES_USER", "postgres")
    password = os.getenv("POSTGRES_PASSWORD", "postgres")
    host = os.getenv("POSTGRES_HOST", "localhost")
    port = int(os.getenv("POSTGRES_PORT", 5432))
    dbname = os.getenv("POSTGRES_DB", "vetsentinel")
    return {
        "user": user,
        "password": password,
        "host": host,
        "port": port,
        "dbname": dbname
    }

def get_db_connection():
    """
    Returns an active database connection.
    Attempts PostgreSQL first; falls back to SQLite if PostgreSQL is unreachable.
    """
    # 1. Try PostgreSQL via psycopg2
    try:
        import psycopg2
        import psycopg2.extras
        params = get_postgres_connection_params()
        conn = psycopg2.connect(**params)
        return conn, "POSTGRES"
    except Exception as pg_err:
        # 2. Fallback to SQLite
        import sqlite3
        conn = sqlite3.connect(SQLITE_DB_PATH, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn, "SQLITE"


def create_postgres_database_if_not_exists():
    """Connect to default 'postgres' database and create target database if missing."""
    try:
        import psycopg2
        from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
        params = get_postgres_connection_params()
        target_db = params["dbname"]
        
        # Connect to maintenance db
        admin_params = dict(params)
        admin_params["dbname"] = "postgres"
        
        conn = psycopg2.connect(**admin_params)
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()
        
        cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (target_db,))
        exists = cur.fetchone()
        if not exists:
            cur.execute(f'CREATE DATABASE "{target_db}"')
            print(f"[PostgreSQL] Created database '{target_db}' successfully.")
        
        cur.close()
        conn.close()
        return True
    except Exception as e:
        print(f"[PostgreSQL] Auto-database creation check note: {e}")
        return False


def init_db():
    """Initializes tables and seeds initial surveillance data in PostgreSQL (or SQLite fallback)."""
    # Try auto-creating target database in PostgreSQL if admin connection succeeds
    create_postgres_database_if_not_exists()

    conn, db_type = get_db_connection()
    cursor = conn.cursor()

    print(f"[*] Initializing database schema on engine: {db_type}")

    if db_type == "POSTGRES":
        # PostgreSQL DDL
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS outbreaks (
                id VARCHAR(50) PRIMARY KEY,
                disease VARCHAR(255) NOT NULL,
                state VARCHAR(100) NOT NULL,
                district VARCHAR(100) NOT NULL,
                block VARCHAR(100) NOT NULL,
                cases INTEGER NOT NULL,
                suspected INTEGER NOT NULL,
                animals_affected INTEGER NOT NULL,
                risk VARCHAR(50) NOT NULL,
                status VARCHAR(50) NOT NULL,
                vet_officer VARCHAR(150) NOT NULL,
                containment_zone VARCHAR(100) NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS map_markers (
                id VARCHAR(50) PRIMARY KEY,
                district VARCHAR(100) NOT NULL,
                block VARCHAR(100) NOT NULL,
                state VARCHAR(100) NOT NULL,
                x DOUBLE PRECISION NOT NULL,
                y DOUBLE PRECISION NOT NULL,
                latitude DOUBLE PRECISION DEFAULT 18.5204,
                longitude DOUBLE PRECISION DEFAULT 73.8567,
                risk VARCHAR(50) NOT NULL,
                risk_class VARCHAR(50) NOT NULL,
                disease VARCHAR(255) NOT NULL,
                status VARCHAR(50) NOT NULL,
                confirmed_cases INTEGER NOT NULL,
                suspected_cases INTEGER NOT NULL,
                affected_farms INTEGER NOT NULL,
                animals_affected INTEGER NOT NULL,
                ring_radius_km DOUBLE PRECISION NOT NULL,
                containment_status VARCHAR(255) NOT NULL,
                last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS actions_required (
                id VARCHAR(50) PRIMARY KEY,
                severity VARCHAR(50) NOT NULL,
                badge VARCHAR(50) NOT NULL,
                title VARCHAR(255) NOT NULL,
                description TEXT NOT NULL,
                target VARCHAR(255) NOT NULL,
                button_text VARCHAR(100) NOT NULL,
                action_type VARCHAR(100) NOT NULL,
                is_completed INTEGER DEFAULT 0
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS containment_zones (
                zone_id VARCHAR(50) PRIMARY KEY,
                district VARCHAR(100) NOT NULL,
                disease VARCHAR(255) NOT NULL,
                infected_radius VARCHAR(100) NOT NULL,
                surveillance_radius VARCHAR(100) NOT NULL,
                buffer_radius VARCHAR(100) NOT NULL,
                villages INTEGER NOT NULL,
                census INTEGER NOT NULL,
                checkposts INTEGER NOT NULL,
                status VARCHAR(50) NOT NULL
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS vaccine_inventory (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                stock INTEGER NOT NULL,
                safety_threshold INTEGER NOT NULL,
                temp_celsius DOUBLE PRECISION NOT NULL,
                status VARCHAR(100) NOT NULL,
                last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS audit_logs (
                id SERIAL PRIMARY KEY,
                timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                action VARCHAR(100) NOT NULL,
                actor VARCHAR(100) NOT NULL,
                details TEXT NOT NULL,
                ip_address VARCHAR(50) NOT NULL,
                status VARCHAR(50) NOT NULL
            );
        """)

    else:
        # SQLite DDL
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
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS map_markers (
                id TEXT PRIMARY KEY,
                district TEXT NOT NULL,
                block TEXT NOT NULL,
                state TEXT NOT NULL,
                x REAL NOT NULL,
                y REAL NOT NULL,
                latitude REAL DEFAULT 18.5204,
                longitude REAL DEFAULT 73.8567,
                risk TEXT NOT NULL,
                risk_class TEXT NOT NULL,
                disease TEXT NOT NULL,
                status TEXT NOT NULL,
                confirmed_cases INTEGER NOT NULL,
                suspected_cases INTEGER NOT NULL,
                affected_farms INTEGER NOT NULL,
                animals_affected INTEGER NOT NULL,
                ring_radius_km REAL NOT NULL,
                containment_status TEXT NOT NULL,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)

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
            );
        """)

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
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS vaccine_inventory (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                stock INTEGER NOT NULL,
                safety_threshold INTEGER NOT NULL,
                temp_celsius REAL NOT NULL,
                status TEXT NOT NULL,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                action TEXT NOT NULL,
                actor TEXT NOT NULL,
                details TEXT NOT NULL,
                ip_address TEXT NOT NULL,
                status TEXT NOT NULL
            );
        """)

    conn.commit()
    seed_initial_data(conn, cursor, db_type)
    cursor.close()
    conn.close()
    print(f"[OK] {db_type} database schema initialized & seeded successfully.")


def seed_initial_data(conn, cursor, db_type):
    """Seed data across Maharashtra state districts."""
    cursor.execute("SELECT COUNT(*) FROM outbreaks")
    row = cursor.fetchone()
    count = row[0] if row else 0

    if count > 0:
        return

    print(f"[*] Seeding initial livestock surveillance dataset into {db_type}...")

    # 1. Outbreaks
    outbreaks = [
        ("OB-MH-021", "Lumpy Skin Disease", "Maharashtra", "Pune", "Baramati & Haveli", 28, 14, 512, "HIGH", "ACTIVE", "Dr. A. B. Deshmukh", "5 km Radius"),
        ("OB-MH-020", "Foot & Mouth Disease", "Maharashtra", "Ahmednagar", "Sangamner & Rahata", 16, 9, 340, "HIGH", "ACTIVE", "Dr. S. K. Shinde", "6 km Buffer Zone"),
        ("OB-MH-019", "Brucellosis Surveillance", "Maharashtra", "Kolhapur", "Karveer & Hatkanangle", 7, 3, 115, "LOW", "MONITORING", "Dr. P. R. Patil", "2 km Surveillance"),
        ("OB-MH-018", "Anthrax Alert", "Maharashtra", "Satara", "Karad & Phaltan", 9, 4, 168, "HIGH", "CONTAINED", "Dr. M. V. Kadam", "3 km Bio-Safety"),
        ("OB-MH-017", "PPR (Goat Plague)", "Maharashtra", "Solapur", "Pandharpur & Malshiras", 18, 8, 245, "MEDIUM", "ACTIVE", "Dr. N. G. Gaikwad", "4 km Radius"),
        ("OB-MH-016", "Lumpy Skin Disease", "Maharashtra", "Nashik", "Malegaon & Niphad", 22, 11, 410, "HIGH", "ACTIVE", "Dr. R. T. Sonawane", "5 km Radius"),
        ("OB-MH-015", "Black Quarter (BQ)", "Maharashtra", "Chh. Sambhaji Nagar", "Paithan & Gangapur", 6, 2, 85, "CONTROLLED", "CONTROLLED", "Dr. V. M. Joshi", "2 km Buffer"),
        ("OB-MH-014", "Haemorrhagic Septicaemia", "Maharashtra", "Nagpur", "Umred & Katol", 12, 7, 192, "MEDIUM", "ACTIVE", "Dr. D. S. Wankhede", "4 km Ring")
    ]

    # 2. Map Hotspot Markers across Maharashtra (with real GIS Coordinates)
    markers = [
        ("LOC-PUN", "Pune", "Baramati & Haveli", "Maharashtra", 34.0, 52.0, 18.5204, 73.8567, "HIGH", "high-risk", "Lumpy Skin Disease", "ACTIVE", 28, 14, 11, 512, 5, "Level-3 Ring Containment Active", "2026-08-25 12:30:00"),
        ("LOC-AHM", "Ahmednagar", "Sangamner & Rahata", "Maharashtra", 38.0, 42.0, 19.5761, 74.2070, "HIGH", "high-risk", "Foot & Mouth Disease", "ACTIVE", 16, 9, 7, 340, 6, "Milking Cattle Quarantine", "2026-08-25 11:45:00"),
        ("LOC-NSK", "Nashik", "Malegaon & Niphad", "Maharashtra", 28.0, 32.0, 19.9975, 73.7898, "HIGH", "high-risk", "Lumpy Skin Disease", "ACTIVE", 22, 11, 9, 410, 5, "Vector Fogging Active", "2026-08-25 10:15:00"),
        ("LOC-SAT", "Satara", "Karad & Phaltan", "Maharashtra", 31.0, 64.0, 17.2878, 74.1831, "HIGH", "high-risk", "Anthrax Alert", "CONTAINED", 9, 4, 3, 168, 3, "Deep Burial Bio-Shield Active", "2026-08-25 09:30:00"),
        ("LOC-KOL", "Kolhapur", "Karveer & Hatkanangle", "Maharashtra", 28.0, 76.0, 16.7050, 74.2433, "LOW", "low-risk", "Brucellosis Surveillance", "MONITORING", 7, 3, 4, 115, 2, "Dairy Herd Serology Testing", "2026-08-25 08:00:00"),
        ("LOC-SOL", "Solapur", "Pandharpur & Malshiras", "Maharashtra", 48.0, 66.0, 17.6775, 75.3278, "MEDIUM", "medium-risk", "PPR (Goat Plague)", "ACTIVE", 18, 8, 8, 245, 4, "Weekly Livestock Market Banned", "2026-08-25 12:15:00"),
        ("LOC-CSN", "Chh. Sambhaji Nagar", "Paithan & Gangapur", "Maharashtra", 46.0, 36.0, 19.8762, 75.3433, "CONTROLLED", "controlled-risk", "Black Quarter (BQ)", "CONTROLLED", 6, 2, 2, 85, 2, "Post-Vaccination Inoculated", "2026-08-24 18:00:00"),
        ("LOC-LAT", "Latur", "Ausa & Nilanga", "Maharashtra", 56.0, 56.0, 18.4088, 76.5604, "SUSPECTED", "suspected-risk", "Lumpy Skin Disease", "SUSPECTED", 5, 12, 4, 110, 3, "Precautionary Surveillance Ring", "2026-08-25 07:20:00"),
        ("LOC-NGP", "Nagpur", "Umred & Katol", "Maharashtra", 82.0, 24.0, 21.1458, 79.0882, "MEDIUM", "medium-risk", "Haemorrhagic Septicaemia", "ACTIVE", 12, 7, 5, 192, 4, "Inter-District Checkpost Active", "2026-08-25 11:00:00"),
        ("LOC-AMR", "Amravati", "Achalpur & Morshi", "Maharashtra", 67.0, 36.0, 20.9374, 77.7796, "CONTROLLED", "controlled-risk", "Lumpy Skin Disease", "CONTROLLED", 4, 2, 2, 60, 3, "Post-Vaccination Ring Quarantined", "2026-08-24 16:30:00")
    ]

    # 3. Actions Required for Maharashtra
    actions = [
        ("ACT-01", "critical", "CRITICAL", "650 LSD vaccines required", "Baramati & Indapur Block, Pune — Urgent stock replenishment of Goat Pox homologous vaccine.", "Pune Central Veterinary Polyclinic", "Dispatch Stock", "dispatch_vaccines", 0),
        ("ACT-02", "warning", "WARNING", "4 villages require squad inspection", "Sangamner, Rahata, Shirdi — Suspected FMD vesicular oral lesions reported.", "Ahmednagar Rapid Squad #2", "Assign Squads", "assign_squads", 0),
        ("ACT-03", "critical", "CRITICAL", "3 mobile epidemic units needed", "Nashik-Malegaon livestock transit corridor checkpost.", "Malegaon Checkpost #1", "Deploy Teams", "deploy_teams", 0),
        ("ACT-04", "attention", "ATTENTION", "1 containment plan pending sign-off", "Solapur Cluster OB-MH-017 — 5km bio-security perimeter gazette awaiting approval.", "Solapur Collectorate", "Review & Sign", "review_plan", 0)
    ]

    # 4. Containment Zones
    zones = [
        ("CZ-MH-001", "Pune (Baramati)", "Lumpy Skin Disease", "1 km Infected Zone", "5 km Surveillance Ring", "10 km Buffer Zone", 18, 8420, 8, "STRICT CONTAINMENT"),
        ("CZ-MH-002", "Ahmednagar (Sangamner)", "Foot & Mouth Disease", "1 km Infected Zone", "6 km Surveillance Ring", "12 km Buffer Zone", 14, 6190, 5, "ACTIVE QUARANTINE"),
        ("CZ-MH-003", "Solapur (Pandharpur)", "PPR (Goat Plague)", "1 km Infected Zone", "4 km Surveillance Ring", "8 km Buffer Zone", 11, 4850, 4, "MARKET SHUTDOWN")
    ]

    # 5. Vaccine Inventory in State Depots (Pune Aundh Depot)
    vaccines = [
        ("LSD Goat Pox Strain (100-dose)", 6200, 3000, 4.1, "REORDER TRIGGERED"),
        ("FMD Polyvalent Oil Adjuvant (Raksha-Ovac)", 16800, 7000, 3.7, "HEALTHY"),
        ("Anthrax Spore Vaccine (Live)", 3400, 1500, 4.4, "HEALTHY"),
        ("HS & BQ Combined Vaccine", 8900, 4000, 4.0, "HEALTHY"),
        ("PPR Sungri-96 Vaccine (Sheep & Goat)", 5400, 2500, 3.9, "HEALTHY")
    ]

    # 6. Audit Logs
    logs = [
        ("2026-08-25 10:45:00", "VACCINE_DISPATCH", "Dr. A. B. Deshmukh", "Dispatched 2,000 Goat Pox doses to Baramati Mobile Unit", "10.0.4.12", "SUCCESS"),
        ("2026-08-25 09:30:00", "CONTAINMENT_PERIMETER_UPDATE", "Collector Office Pune", "Approved 5km ring containment for Haveli block", "10.0.1.5", "SUCCESS"),
        ("2026-08-25 08:15:00", "CASE_VERIFICATION", "Dr. S. K. Shinde", "Verified 4 new FMD lesions in Sangamner herd #44", "10.0.4.88", "SUCCESS"),
        ("2026-08-24 18:00:00", "EPIDEMIC_ALERT_ISSUED", "State Surveillance Cell", "Issued Level-2 Advisory for PPR in Solapur district", "10.0.0.1", "SUCCESS")
    ]

    ph = "%s" if db_type == "POSTGRES" else "?"

    cursor.executemany(f"INSERT INTO outbreaks VALUES ({','.join([ph]*12)}, CURRENT_TIMESTAMP)", outbreaks)

    cursor.executemany(f"""
        INSERT INTO map_markers 
        (id, district, block, state, x, y, latitude, longitude, risk, risk_class, disease, status, confirmed_cases, suspected_cases, affected_farms, animals_affected, ring_radius_km, containment_status, last_updated) 
        VALUES ({','.join([ph]*19)})
    """, markers)

    cursor.executemany(f"INSERT INTO actions_required VALUES ({','.join([ph]*9)})", actions)
    cursor.executemany(f"INSERT INTO containment_zones VALUES ({','.join([ph]*10)})", zones)
    cursor.executemany(f"INSERT INTO vaccine_inventory (name, stock, safety_threshold, temp_celsius, status) VALUES ({','.join([ph]*5)})", vaccines)
    cursor.executemany(f"INSERT INTO audit_logs (timestamp, action, actor, details, ip_address, status) VALUES ({','.join([ph]*6)})", logs)

    conn.commit()
    print(f"[OK] Seeding completed: 8 outbreaks, 10 GIS markers, 4 actions, 3 containment zones, 5 vaccines, 4 audit logs.")


if __name__ == "__main__":
    init_db()
