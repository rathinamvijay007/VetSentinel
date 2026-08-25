# Farmer / Livestock Health Portal Backend

A production-structured FastAPI backend built for the **Farmer / Livestock Health Portal**. Provides multi-tenant security, farmer authentication, livestock management, sick animal health case reporting, symptom-driven AI mock diagnosis, vet discovery via Haversine distance search, appointment booking, vaccination reminders, and disease outbreak alerts.

---

## Tech Stack

- **Framework**: Python 3.10+ / FastAPI
- **Database**: PostgreSQL 18 with `asyncpg` driver
- **ORM**: SQLAlchemy 2.0 (Async)
- **Migrations**: Alembic
- **Validation**: Pydantic v2
- **Authentication**: JWT (JSON Web Tokens) with `bcrypt` password hashing

---

## Project Structure

```text
farmers/
├── app/
│   ├── main.py              # FastAPI application entrypoint & router registration
│   ├── database.py          # SQLAlchemy engine, session maker, & DeclarativeBase
│   ├── models/              # SQLAlchemy database models (User, Animal, Case, Vet, etc.)
│   ├── schemas/             # Pydantic request & response validation schemas
│   ├── routers/             # API route handlers (Auth, Farmer, Animals, Cases, AI, Vets, etc.)
│   ├── services/            # Core business logic and database interactions
│   └── utils/               # Security utilities & FastAPI dependencies (JWT, auth checks)
│
├── alembic/                 # Database migration scripts
│   ├── versions/            # Revision histories
│   └── env.py               # Alembic environment configuration
│
├── .env                     # Local environment variables (IGNORED BY GIT)
├── .env.example             # Environment template with placeholder values
├── .gitignore               # Git exclusion rules
├── alembic.ini              # Alembic configuration
├── requirements.txt         # Pinned Python package dependencies
└── README.md                # Project documentation
```

---

## Prerequisites

- **Python**: 3.10 or higher
- **PostgreSQL**: 14+ (Database named `livestock`)
- **Git**

---

## Quick Setup Guide

### 1. Clone the Repository
```bash
git clone <repository_url>
cd farmers
```

### 2. Create & Activate Virtual Environment
**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**Linux / macOS:**
```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Environment Configuration
Copy `.env.example` to `.env` and fill in your PostgreSQL database credentials and JWT secret key:

```bash
cp .env.example .env
```

**.env content example:**
```env
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/livestock
JWT_SECRET=super_secret_key_farmer_portal_2026
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173
```

---

## Database Migration & Setup

Ensure your local PostgreSQL server is running and the database `livestock` is created:

```sql
CREATE DATABASE livestock;
```

Run Alembic migrations to create all database tables:

```bash
alembic upgrade head
```

*(Sample veterinary providers and outbreak alerts automatically seed into the database on first query.)*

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
