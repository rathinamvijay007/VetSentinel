"""
Government Livestock Health Command Center
Full-Stack Python Backend & REST API Server
"""

import sys
import os
import json
import sqlite3
import mimetypes
from urllib.parse import urlparse, parse_qs
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from database import init_db, get_db_connection

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PORT = 8000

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
        path = parsed_url.path
        query_params = parse_qs(parsed_url.query)

        # Route API requests
        if path.startswith("/api/"):
            self.handle_api_get(path, query_params)
        else:
            # Default to index.html if root requested
            if path == "/" or path == "":
                self.path = "/index.html"
            return super().do_GET()

    def do_POST(self):
        parsed_url = urlparse(self.path)
        path = parsed_url.path

        if path.startswith("/api/"):
            self.handle_api_post(path)
        else:
            self._send_error("Method Not Allowed for static assets", 405)

    # -------------------------------------------------------------
    # API GET ROUTER
    # -------------------------------------------------------------
    def handle_api_get(self, path, query_params):
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 1. Summary & Dashboard KPIs
            if path == "/api/dashboard/summary":
                cursor.execute("SELECT COUNT(*) as total_outbreaks, SUM(cases) as total_confirmed, SUM(suspected) as total_suspected, SUM(animals_affected) as total_animals FROM outbreaks WHERE status != 'RESOLVED'")
                outbreak_stats = dict(cursor.fetchone())

                cursor.execute("SELECT COUNT(DISTINCT district) as high_risk_districts FROM outbreaks WHERE risk = 'HIGH'")
                high_risk = cursor.fetchone()[0]

                cursor.execute("SELECT COUNT(*) FROM actions_required WHERE is_completed = 0")
                pending_actions = cursor.fetchone()[0]

                cursor.execute("SELECT AVG((completed_doses * 100.0) / target_doses) FROM vaccination_drives")
                avg_vac = round(cursor.fetchone()[0] or 74.0, 1)

                response = {
                    "success": True,
                    "kpis": {
                        "active_outbreaks": outbreak_stats["total_outbreaks"] or 0,
                        "high_risk_districts": high_risk or 0,
                        "animals_affected": outbreak_stats["total_animals"] or 0,
                        "vaccination_coverage_pct": avg_vac,
                        "confirmed_cases": outbreak_stats["total_confirmed"] or 0,
                        "suspected_cases": outbreak_stats["total_suspected"] or 0,
                        "pending_actions": pending_actions,
                        "vaccines_required": 450
                    },
                    "trend_7_days": {
                        "labels": ["18 Aug", "19 Aug", "20 Aug", "21 Aug", "22 Aug", "23 Aug", "24 Aug"],
                        "confirmed": [12, 16, 19, 28, 20, 26, 23],
                        "suspected": [8, 10, 14, 18, 12, 15, 11],
                        "high_risk": [5, 6, 9, 14, 11, 15, 14]
                    },
                    "response_benchmarks": [
                        {"label": "Containment Actions", "percentage": 72, "status": "3 Buffer Zones Active"},
                        {"label": "Vaccination Coverage", "percentage": int(avg_vac), "status": "Ring Immunization in 5km Radius"},
                        {"label": "Field Inspections", "percentage": 81, "status": "42 Mobile Squads Deployed"},
                        {"label": "Case Verification", "percentage": 94, "status": "RT-PCR Turnaround < 18h"},
                        {"label": "Resource Allocation", "percentage": 68, "status": "Replenishment Dispatched"}
                    ]
                }
                self._send_json(response)

            # 2. Outbreaks List (with Search & District Filters)
            elif path == "/api/outbreaks":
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
                cursor.execute(sql, params)
                outbreaks = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "count": len(outbreaks), "data": outbreaks})

            # 3. GIS Map Markers
            elif path == "/api/map/markers":
                risk = query_params.get("risk", [None])[0]
                disease = query_params.get("disease", [None])[0]

                sql = "SELECT * FROM map_markers WHERE 1=1"
                params = []

                if risk and risk != "ALL":
                    sql += " AND risk = ?"
                    params.append(risk)
                if disease and disease != "ALL":
                    sql += " AND disease LIKE ?"
                    params.append(f"%{disease}%")

                cursor.execute(sql, params)
                markers = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "count": len(markers), "markers": markers})

            # 4. Actions Required Queue
            elif path == "/api/actions":
                cursor.execute("SELECT * FROM actions_required ORDER BY is_completed ASC, id ASC")
                actions = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "actions": actions})

            # 5. Containment Zones
            elif path == "/api/containment":
                cursor.execute("SELECT * FROM containment_zones")
                zones = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "containment_zones": zones})

            # 6. Vaccination Drives & Cold-Chain
            elif path == "/api/vaccinations":
                cursor.execute("SELECT * FROM vaccination_drives")
                drives = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "drives": drives})

            # 7. Resources & Logistics
            elif path == "/api/resources":
                cursor.execute("SELECT * FROM vaccine_inventory")
                vaccines = [dict(row) for row in cursor.fetchall()]

                cursor.execute("SELECT * FROM veterinary_personnel")
                personnel = [dict(row) for row in cursor.fetchall()]

                self._send_json({
                    "success": True,
                    "vaccine_stocks": vaccines,
                    "veterinary_personnel": personnel
                })

            # 8. Official Advisories
            elif path == "/api/alerts":
                cursor.execute("SELECT * FROM advisories ORDER BY published_at DESC")
                advisories = [dict(row) for row in cursor.fetchall()]
                self._send_json({"success": True, "advisories": advisories})

            # 9. Gateways Sync Health
            elif path == "/api/sync/status":
                self._send_json({
                    "success": True,
                    "node": "NIC-DAHD-TN-04",
                    "latency_ms": 24,
                    "gateways": [
                        {"name": "National Animal Disease Referral System (NADRS II)", "status": "ONLINE", "last_sync": "2 mins ago"},
                        {"name": "Information Network for Animal Productivity & Health (INAPH)", "status": "SYNCHRONIZED", "last_sync": "5 mins ago"},
                        {"name": "Laboratory Information Management System (LIMS)", "status": "SYNCHRONIZED", "last_sync": "12 mins ago"}
                    ]
                })

            # 10. Generate / Download Report
            elif path == "/api/reports/export":
                report_data = {
                    "bulletin_title": "State Livestock Epidemiological Surveillance Bulletin - Week 34",
                    "state": "Tamil Nadu",
                    "timestamp": "2026-08-24T12:00:00Z",
                    "executive_summary": "Lumpy Skin Disease active in western cluster. Ring vaccination in 5km perimeter at 74% completion. Strict border checkpost quarantine active at Walayar corridor.",
                    "active_clusters": 12,
                    "animals_at_risk": 2431
                }
                self._send_json({"success": True, "report": report_data})

            else:
                self._send_error("API endpoint not found", 404)

        except Exception as e:
            self._send_error(f"Internal Server Error: {str(e)}", 500)
        finally:
            conn.close()

    # -------------------------------------------------------------
    # API POST ROUTER (CRUD & MUTATIONS)
    # -------------------------------------------------------------
    def handle_api_post(self, path):
        body = self._read_json_body()
        conn = get_db_connection()
        cursor = conn.cursor()

        try:
            # 1. Create New Outbreak
            if path == "/api/outbreaks":
                outbreak_id = body.get("id") or f"OB-0{cursor.execute('SELECT COUNT(*) + 1 FROM outbreaks').fetchone()[0]:02d}"
                disease = body.get("disease", "Suspected Viral Infection")
                state = body.get("state", "Tamil Nadu")
                district = body.get("district", "Coimbatore")
                block = body.get("block", "Central")
                cases = int(body.get("cases", 1))
                suspected = int(body.get("suspected", 0))
                animals_affected = int(body.get("animals_affected", cases + suspected))
                risk = body.get("risk", "HIGH")
                status = body.get("status", "ACTIVE")
                vet_officer = body.get("vet_officer", "Dr. S. Ramanathan, IAS")
                containment_zone = body.get("containment_zone", "5 km Radius")

                cursor.execute("""
                    INSERT INTO outbreaks (id, disease, state, district, block, cases, suspected, animals_affected, risk, status, vet_officer, containment_zone)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (outbreak_id, disease, state, district, block, cases, suspected, animals_affected, risk, status, vet_officer, containment_zone))
                conn.commit()

                self._send_json({"success": True, "message": "Outbreak recorded successfully", "outbreak_id": outbreak_id}, 201)

            # 2. Publish Official Advisory
            elif path == "/api/alerts":
                urgency = body.get("urgency", "CRITICAL")
                badge = "CRITICAL" if urgency == "CRITICAL" else "WARNING"
                title = body.get("title", "Official Disease Control Notice")
                english_text = body.get("english_text", "")
                tamil_text = body.get("tamil_text", "")
                districts = body.get("target_districts", "All Surveillance Zones")

                cursor.execute("""
                    INSERT INTO advisories (urgency, badge, title, english_text, tamil_text, target_districts)
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (urgency, badge, title, english_text, tamil_text, districts))
                conn.commit()

                self._send_json({"success": True, "message": "Statutory advisory broadcasted and saved to database."}, 201)

            # 3. Vaccine Stock Requisition & Allocation
            elif path == "/api/vaccinations/requisition":
                vaccine_type = body.get("vaccine_type", "LSD Goat Pox Strain (100-dose)")
                doses = int(body.get("doses", 650))
                depot = body.get("depot", "Pune Central Veterinary Polyclinic")

                # Deduct inventory stock
                cursor.execute("UPDATE vaccine_inventory SET stock = MAX(0, stock - ?) WHERE name LIKE ?", (doses, f"%{vaccine_type.split()[0]}%"))
                
                # Mark action item 1 (vaccines required) as completed if applicable
                cursor.execute("UPDATE actions_required SET is_completed = 1 WHERE id = 'ACT-01'")
                
                conn.commit()

                self._send_json({
                    "success": True,
                    "message": f"Successfully allocated and dispatched {doses} doses to {depot}.",
                    "doses_dispatched": doses
                })

            # 4. Complete Action Required
            elif path == "/api/actions/complete":
                action_id = body.get("action_id")
                cursor.execute("UPDATE actions_required SET is_completed = 1 WHERE id = ?", (action_id,))
                conn.commit()

                self._send_json({"success": True, "message": f"Action {action_id} completed successfully."})

            else:
                self._send_error("API POST route not found", 404)

        except Exception as e:
            conn.rollback()
            self._send_error(f"Failed to process request: {str(e)}", 500)
        finally:
            conn.close()

def run_server(port=PORT):
    sys.stdout.reconfigure(encoding='utf-8')
    init_db()
    server_address = ('', port)
    httpd = ThreadingHTTPServer(server_address, CommandCenterAPIHandler)
    print("============================================================")
    print("Government Livestock Health Command Center API & Frontend")
    print(f"Server running on: http://localhost:{port}")
    print(f"REST API Endpoints: http://localhost:{port}/api/dashboard/summary")
    print("============================================================")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
        httpd.server_close()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    run_server(port)
