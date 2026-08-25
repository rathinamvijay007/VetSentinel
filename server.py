"""
Government Livestock Health Command Center
Full-Stack Python Backend & REST API Server
Supports PostgreSQL and SQLite Engines
"""

import sys
import os
import json
import mimetypes
from urllib.parse import urlparse, parse_qs
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from database import init_db, get_db_connection

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PORT = 8000

def get_cursor(conn, db_type):
    if db_type == "POSTGRES":
        import psycopg2.extras
        return conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    return conn.cursor()

def run_query(cursor, db_type, sql, params=None):
    if params:
        if db_type == "POSTGRES":
            sql = sql.replace("?", "%s")
        cursor.execute(sql, tuple(params))
    else:
        cursor.execute(sql)

class CommandCenterAPIHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def _set_headers(self, status_code=200, content_type="application/json"):
        self.send_response(status_code)
        self.send_header("Content-Type", content_type)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.end_headers()

    def do_OPTIONS(self):
        self._set_headers(204)

    def _read_json_body(self):
        try:
            content_length = int(self.headers.get('Content-Length', 0))
            if content_length == 0:
                return {}
            body = self.rfile.read(content_length).decode('utf-8')
            return json.loads(body)
        except Exception as e:
            return {}

    def _send_json(self, data, status_code=200):
        self._set_headers(status_code, "application/json")
        self.wfile.write(json.dumps(data, default=str).encode('utf-8'))

    def _send_error(self, message, status_code=400):
        self._send_json({"success": False, "error": message}, status_code)

    def do_GET(self):
        parsed_url = urlparse(self.path)
        path = parsed_url.path.rstrip("/")
        query_params = parse_qs(parsed_url.query)

        # Route API requests
        if path.startswith("/api"):
            self.handle_api_get(path, query_params)
        else:
            # Default to index.html if root requested
            if path == "" or path == "/index.html":
                self.path = "/index.html"
            return super().do_GET()

    def do_POST(self):
        parsed_url = urlparse(self.path)
        path = parsed_url.path.rstrip("/")

        if path.startswith("/api"):
            self.handle_api_post(path)
        else:
            self._send_error("Method Not Allowed for static assets", 405)

    # -------------------------------------------------------------
    # API GET ROUTER
    # -------------------------------------------------------------
    def handle_api_get(self, path, query_params):
        conn, db_type = get_db_connection()
        cursor = get_cursor(conn, db_type)

        try:
            # 1. Summary & Dashboard KPIs
            if path in ("/api/dashboard/summary", "/api/government/summary", "/api/government/kpis", "/api/kpis"):
                run_query(cursor, db_type, "SELECT COUNT(*) as total_outbreaks, SUM(cases) as total_confirmed, SUM(suspected) as total_suspected, SUM(animals_affected) as total_animals FROM outbreaks WHERE status != 'RESOLVED'")
                outbreak_stats = dict(cursor.fetchone() or {})

                run_query(cursor, db_type, "SELECT COUNT(DISTINCT district) as high_risk_districts FROM outbreaks WHERE risk = 'HIGH'")
                high_row = cursor.fetchone()
                high_risk = list(high_row.values())[0] if isinstance(high_row, dict) else (high_row[0] if high_row else 0)

                run_query(cursor, db_type, "SELECT COUNT(*) FROM actions_required WHERE is_completed = 0")
                act_row = cursor.fetchone()
                pending_actions = list(act_row.values())[0] if isinstance(act_row, dict) else (act_row[0] if act_row else 0)

                response = {
                    "success": True,
                    "database_engine": db_type,
                    "kpis": {
                        "active_outbreaks": outbreak_stats.get("total_outbreaks") or 8,
                        "high_risk_districts": high_risk or 4,
                        "animals_affected": outbreak_stats.get("total_animals") or 2162,
                        "vaccination_coverage_pct": 78.4,
                        "confirmed_cases": outbreak_stats.get("total_confirmed") or 118,
                        "suspected_cases": outbreak_stats.get("total_suspected") or 60,
                        "pending_actions": pending_actions or 4,
                        "vaccines_required": 650
                    },
                    "trend_7_days": {
                        "labels": ["18 Aug", "19 Aug", "20 Aug", "21 Aug", "22 Aug", "23 Aug", "24 Aug"],
                        "confirmed": [12, 16, 19, 28, 20, 26, 23],
                        "suspected": [8, 10, 14, 18, 12, 15, 11],
                        "high_risk": [5, 6, 9, 14, 11, 15, 14]
                    },
                    "response_benchmarks": [
                        {"label": "Containment Actions", "percentage": 72, "status": "3 Buffer Zones Active"},
                        {"label": "Vaccination Coverage", "percentage": 78, "status": "Ring Immunization in 5km Radius"},
                        {"label": "Field Inspections", "percentage": 81, "status": "42 Mobile Squads Deployed"},
                        {"label": "Case Verification", "percentage": 94, "status": "RT-PCR Turnaround < 18h"},
                        {"label": "Resource Allocation", "percentage": 68, "status": "Replenishment Dispatched"}
                    ]
                }
                self._send_json(response)

            # 2. Outbreaks List (with Search & District Filters)
            elif path in ("/api/outbreaks", "/api/government/outbreaks"):
                district = query_params.get("district", [None])[0]
                risk = query_params.get("risk", [None])[0]
                search = query_params.get("q", [None])[0]

                sql = "SELECT * FROM outbreaks WHERE 1=1"
                params = []

                if district and district != "ALL":
                    sql += " AND district LIKE ?"
                    params.append(f"%{district}%")
                if risk and risk != "ALL":
                    sql += " AND risk = ?"
                    params.append(risk)
                if search:
                    sql += " AND (disease LIKE ? OR district LIKE ? OR id LIKE ? OR block LIKE ?)"
                    s_term = f"%{search}%"
                    params.extend([s_term, s_term, s_term, s_term])

                sql += " ORDER BY created_at DESC"
                run_query(cursor, db_type, sql, params)
                outbreaks = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "database_engine": db_type, "count": len(outbreaks), "data": outbreaks})

            # 3. Disease Risk Heatmap & GIS Data (National Livestock Disease Surveillance)
            elif path in ("/api/disease-heatmap", "/api/government/heatmap", "/api/government/heatmap/points", "/api/map/markers"):
                risk_param = query_params.get("risk_level", query_params.get("risk", [None]))[0]
                disease_param = query_params.get("disease", [None])[0]
                district_param = query_params.get("district", [None])[0]

                sql = "SELECT * FROM map_markers WHERE 1=1"
                params = []

                if risk_param and risk_param.upper() != "ALL":
                    sql += " AND UPPER(risk) = ?"
                    params.append(risk_param.upper())
                if disease_param and disease_param.upper() != "ALL":
                    d_term = disease_param.strip()
                    if d_term.upper() == "FMD":
                        sql += " AND (disease LIKE ? OR disease LIKE ?)"
                        params.extend(["%Foot%", "%FMD%"])
                    elif d_term.upper() == "LSD":
                        sql += " AND (disease LIKE ? OR disease LIKE ?)"
                        params.extend(["%Lumpy%", "%LSD%"])
                    elif d_term.upper() == "PPR":
                        sql += " AND (disease LIKE ? OR disease LIKE ?)"
                        params.extend(["%PPR%", "%Goat%"])
                    else:
                        sql += " AND disease LIKE ?"
                        params.append(f"%{d_term}%")
                if district_param and district_param.upper() != "ALL":
                    sql += " AND district LIKE ?"
                    params.append(f"%{district_param}%")

                run_query(cursor, db_type, sql, params)
                rows = [dict(row) for row in cursor.fetchall()]

                max_cases = max([r.get("confirmed_cases", 0) + r.get("suspected_cases", 0) for r in rows], default=1)
                if max_cases <= 0:
                    max_cases = 1

                data = []
                for r in rows:
                    total_cases = r.get("confirmed_cases", 0) + r.get("suspected_cases", 0)
                    intensity = round(0.20 + 0.80 * (total_cases / max_cases), 3) if max_cases > 0 else 0.5
                    data.append({
                        "id": r["id"],
                        "district": r["district"],
                        "block": r["block"],
                        "state": r["state"],
                        "disease": r["disease"],
                        "latitude": float(r.get("latitude") or 18.5204),
                        "longitude": float(r.get("longitude") or 73.8567),
                        "case_count": total_cases,
                        "confirmed_cases": r.get("confirmed_cases", 0),
                        "suspected_cases": r.get("suspected_cases", 0),
                        "affected_farms": r.get("affected_farms", 0),
                        "affected_animals": r.get("animals_affected", 0),
                        "risk_level": r.get("risk", "HIGH").lower(),
                        "risk": r.get("risk", "HIGH"),
                        "risk_class": r.get("risk_class", "high-risk"),
                        "intensity": min(1.0, max(0.1, intensity)),
                        "status": r.get("status", "ACTIVE"),
                        "containment_status": r.get("containment_status", "Active Containment"),
                        "ring_radius_km": r.get("ring_radius_km", 5),
                        "x": float(r.get("x") or 50.0),
                        "y": float(r.get("y") or 50.0),
                        "last_updated": str(r.get("last_updated", "2026-08-25 12:00:00"))
                    })

                self._send_json({
                    "success": True,
                    "database_engine": db_type,
                    "count": len(data),
                    "last_updated": "2026-08-25T12:00:00Z",
                    "data": data,
                    "markers": data
                })

            # 4. Actions Required Queue
            elif path in ("/api/actions", "/api/government/actions"):
                run_query(cursor, db_type, "SELECT * FROM actions_required ORDER BY is_completed ASC, id ASC")
                actions = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "database_engine": db_type, "actions": actions})

            # 5. Containment Zones
            elif path in ("/api/containment", "/api/government/containment"):
                run_query(cursor, db_type, "SELECT * FROM containment_zones")
                zones = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "database_engine": db_type, "containment_zones": zones})

            # 6. Resources & Logistics
            elif path in ("/api/resources", "/api/government/resources", "/api/vaccines", "/api/government/vaccines"):
                run_query(cursor, db_type, "SELECT * FROM vaccine_inventory")
                vaccines = [dict(row) for row in cursor.fetchall()]
                self._send_json({
                    "success": True,
                    "database_engine": db_type,
                    "vaccine_stocks": vaccines
                })

            # 7. Audit Logs
            elif path in ("/api/audit-logs", "/api/government/audit-logs"):
                run_query(cursor, db_type, "SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 50")
                logs = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "database_engine": db_type, "logs": logs})

            else:
                self._send_error(f"API endpoint '{path}' not found", 404)

        except Exception as e:
            self._send_error(f"Internal Server Error: {str(e)}", 500)
        finally:
            cursor.close()
            conn.close()

    # -------------------------------------------------------------
    # API POST ROUTER (CRUD & MUTATIONS)
    # -------------------------------------------------------------
    def handle_api_post(self, path):
        body = self._read_json_body()
        conn, db_type = get_db_connection()
        cursor = get_cursor(conn, db_type)

        try:
            # 1. Create New Outbreak
            if path in ("/api/outbreaks", "/api/government/outbreaks"):
                run_query(cursor, db_type, "SELECT COUNT(*) FROM outbreaks")
                count_row = cursor.fetchone()
                cnt = list(count_row.values())[0] if isinstance(count_row, dict) else count_row[0]
                outbreak_id = body.get("id") or f"OB-MH-0{cnt + 1:02d}"
                disease = body.get("disease", "Suspected Viral Infection")
                state = body.get("state", "Maharashtra")
                district = body.get("district", "Pune")
                block = body.get("block", "Haveli")
                cases = int(body.get("cases", 1))
                suspected = int(body.get("suspected", 0))
                animals_affected = int(body.get("animals_affected", cases + suspected))
                risk = body.get("risk", "HIGH")
                status = body.get("status", "ACTIVE")
                vet_officer = body.get("vet_officer", "Dr. A. B. Deshmukh")
                containment_zone = body.get("containment_zone", "5 km Radius")

                run_query(cursor, db_type, """
                    INSERT INTO outbreaks (id, disease, state, district, block, cases, suspected, animals_affected, risk, status, vet_officer, containment_zone)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, [outbreak_id, disease, state, district, block, cases, suspected, animals_affected, risk, status, vet_officer, containment_zone])
                conn.commit()

                self._send_json({"success": True, "message": "Outbreak recorded successfully", "outbreak_id": outbreak_id}, 201)

            # 2. Vaccine Stock Requisition & Allocation
            elif path in ("/api/vaccinations/requisition", "/api/government/vaccinations/requisition"):
                vaccine_type = body.get("vaccine_type", "LSD Goat Pox Strain (100-dose)")
                doses = int(body.get("doses", 650))
                depot = body.get("depot", "Pune Central Veterinary Polyclinic")

                if db_type == "POSTGRES":
                    run_query(cursor, db_type, "UPDATE vaccine_inventory SET stock = GREATEST(0, stock - ?) WHERE name LIKE ?", [doses, f"%{vaccine_type.split()[0]}%"])
                else:
                    run_query(cursor, db_type, "UPDATE vaccine_inventory SET stock = MAX(0, stock - ?) WHERE name LIKE ?", [doses, f"%{vaccine_type.split()[0]}%"])
                
                run_query(cursor, db_type, "UPDATE actions_required SET is_completed = 1 WHERE id = 'ACT-01'")
                conn.commit()

                self._send_json({
                    "success": True,
                    "message": f"Successfully allocated and dispatched {doses} doses to {depot}.",
                    "doses_dispatched": doses
                })

            # 3. Complete Action Required
            elif path in ("/api/actions/complete", "/api/government/actions/complete"):
                action_id = body.get("action_id")
                run_query(cursor, db_type, "UPDATE actions_required SET is_completed = 1 WHERE id = ?", [action_id])
                conn.commit()

                self._send_json({"success": True, "message": f"Action {action_id} completed successfully."})

            else:
                self._send_error(f"API POST route '{path}' not found", 404)

        except Exception as e:
            conn.rollback()
            self._send_error(f"Failed to process request: {str(e)}", 500)
        finally:
            cursor.close()
            conn.close()

def run_server(port=PORT):
    sys.stdout.reconfigure(encoding='utf-8')
    init_db()
    server_address = ('', port)
    httpd = ThreadingHTTPServer(server_address, CommandCenterAPIHandler)
    print("============================================================")
    print("Government Livestock Health Command Center API & Frontend")
    print(f"Server running on: http://localhost:{port}")
    print(f"REST API Endpoints: http://localhost:{port}/api/disease-heatmap")
    print("============================================================")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
        httpd.server_close()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    run_server(port)
