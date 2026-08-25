# Farmer / Livestock Health Portal Backend

A production-structured FastAPI backend built for the **Farmer / Livestock Health Portal**. Provides multi-tenant security, farmer authentication, livestock management, sick animal health case reporting, symptom-driven AI mock diagnosis, vet discovery via Haversine distance search, appointment booking, vaccination reminders, and disease outbreak alerts.

---

## Tech Stack

- **Framework**: Python 3.10+ / FastAPI & Threaded HTTP Server
- **Database**: PostgreSQL 14+ with `asyncpg` (Async) and `psycopg2` (Sync) drivers
- **ORM**: SQLAlchemy 2.0 (Async Session & Connection Pooling)
- **Migrations**: Alembic & `python database.py`
- **Frontend / GIS**: React 18, Leaflet.js v1.9.4, Leaflet.heat v0.2.0
- **Validation**: Pydantic v2
- **Authentication**: JWT (JSON Web Tokens) with `bcrypt` password hashing

---

## PostgreSQL Database Setup

### Option A: Run PostgreSQL in Docker (Recommended & Instant)
```bash
docker run --name vetsentinel-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=vetsentinel -p 5432:5432 -d postgres:16
```

### Option B: Local PostgreSQL Installation
1. Start PostgreSQL server on port `5432`.
2. Connect to PostgreSQL and create the database:
```sql
CREATE DATABASE vetsentinel;
```

### Environment Configuration (.env)
Create or configure `.env`:
```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/vetsentinel
DATABASE_URL_SYNC=postgresql://postgres:postgres@localhost:5432/vetsentinel
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=vetsentinel
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
```

### Initialize & Seed PostgreSQL Tables
Run the database initializer to create all tables (`map_markers`, `outbreaks`, `containment_zones`, `vaccine_inventory`, etc.) and seed full Maharashtra GIS coordinates:
```bash
python database.py
```
*(Note: If PostgreSQL is offline, `database.py` and `server.py` automatically fall back to SQLite for seamless local development).*


---

## Running the Server

Start the Uvicorn development server:

```bash
uvicorn app.main:app --reload
```

The API will be live at: `http://127.0.0.1:8000`

---

## API Documentation (Swagger UI)

Interactive OpenAPI / Swagger documentation is accessible at:
- **`http://127.0.0.1:8000/docs`**
- **ReDoc**: `http://127.0.0.1:8000/redoc`

---

## Authentication Flow in Swagger UI

1. Open `http://127.0.0.1:8000/docs`.
2. Register a new user at `POST /api/auth/register` or Login at `POST /api/auth/login`.
3. Copy the returned `"access_token"`.
4. Click the green **Authorize 🔓** button at the top right of the page.
5. Paste the token into the **Value** input field and click **Authorize**.
6. All protected routes (`/api/farmer/*`, `/api/animals/*`, `/api/cases/*`, etc.) will automatically include your JWT token in request headers.

---

## Complete API Modules Reference

- **`POST /api/auth/register`**, **`POST /api/auth/login`**: User registration & JWT authentication
- **`GET /api/farmer/profile`**, **`PUT /api/farmer/profile`**, **`PUT /api/farmer/language`**: Profile management
- **`POST /api/animals`**, **`GET /api/animals`**, **`GET /api/animals/{id}`**, **`PUT /api/animals/{id}`**, **`DELETE /api/animals/{id}`**: Livestock CRUD
- **`POST /api/cases`**, **`GET /api/cases`**, **`GET /api/cases/{id}`**, **`PUT /api/cases/{id}/description`**, **`PUT /api/cases/{case_id}/location`**, **`POST /api/cases/{id}/symptoms`**, **`POST /api/cases/{id}/images`**, **`POST /api/cases/{id}/voice`**: Health issue reporting
- **`GET /api/cases/{id}/timeline`**, **`GET /api/cases/{id}/tracking`**: Case timeline & status tracking
- **`POST /api/ai/analyze`**, **`GET /api/ai/assessment/{id}`**, **`POST /api/ai/questions`**, **`POST /api/ai/answers`**, **`GET /api/ai/recommendation/{id}`**: Symptom-based Mock AI diagnosis
- **`GET /api/vets/nearby`**, **`GET /api/vets/search`**, **`GET /api/vets/filter`**, **`GET /api/vets/{id}`**, **`GET /api/vets/{id}/availability`**, **`GET /api/vets/{id}/location`**: Vet provider discovery via Haversine distance
- **`POST /api/appointments`**, **`GET /api/appointments`**, **`GET /api/appointments/{id}`**, **`PUT /api/appointments/{id}`**, **`DELETE /api/appointments/{id}`**: Veterinary appointments
- **`POST /api/animals/{id}/vaccinations`**, **`GET /api/animals/{id}/vaccinations`**, **`GET /api/vaccination-reminders`**: Vaccination records & 30-day reminders
- **`GET /api/alerts`**, **`GET /api/alerts/{id}`**, **`PUT /api/alerts/{id}/read`**, **`GET /api/disease-alerts/nearby`**, **`GET /api/seasonal-advisories`**: Disease outbreak alerts & seasonal advisories

---

## Important MVP Limitations & Disclaimers

- **AI Service**: Uses rule-based symptom keyword matching for MVP demonstration. Designed so a real PyTorch/TensorFlow ML inference pipeline can be connected seamlessly in production.
- **Media / Image Uploads**: Accepts image URL strings (`image_url`). Cloud storage buckets (e.g. AWS S3) can be integrated without breaking schema.
- **Voice Notes**: Speech-to-text is implemented as a placeholder endpoint accepting text transcriptions.
- **Veterinary Providers & Alerts**: Includes realistic sample/demo data for initial demonstration purposes.
