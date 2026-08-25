import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from dotenv import load_dotenv

from app.database import engine
from app.routers.auth import router as auth_router
from app.routers.farmer import router as farmer_router
from app.routers.animals import router as animals_router
from app.routers.cases import router as cases_router
from app.routers.ai import router as ai_router
from app.routers.vets import router as vets_router
from app.routers.appointments import router as appointments_router
from app.routers.vaccinations import router as vaccinations_router
from app.routers.alerts import router as alerts_router
from app.routers.government.outbreaks import router as government_outbreaks_router
from app.routers.government.heatmap import router as government_heatmap_router
from app.routers.government.containment import router as government_containment_router
from app.routers.government.dashboard import router as government_dashboard_router
from app.routers.government.sync import router as government_sync_router

load_dotenv()

app = FastAPI(
    title="VetSentinel Livestock Health Portal & Government Command Center API",
    description="Backend API for Livestock Health Portal, Disease Surveillance, Containment, Command Center, and NADRS Synchronization",
    version="1.0.0"
)

# CORS Configuration
raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173")
origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Farmer / Clinical Routers
app.include_router(auth_router)
app.include_router(farmer_router)
app.include_router(animals_router)
app.include_router(cases_router)
app.include_router(ai_router)
app.include_router(vets_router)
app.include_router(appointments_router)
app.include_router(vaccinations_router)
app.include_router(alerts_router)

# Government Routers (M7, M8, M9, M10, M11)
app.include_router(government_outbreaks_router)
app.include_router(government_heatmap_router)
app.include_router(government_containment_router)
app.include_router(government_dashboard_router)
app.include_router(government_sync_router)


@app.get("/")
async def root():
    return {
        "message": "VetSentinel Backend is running",
        "version": "1.0.0",
        "docs_url": "/docs"
    }


@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "VetSentinel Backend",
        "version": "1.0.0"
    }


@app.get("/db-test")
async def db_test():
    try:
        async with engine.connect() as connection:
            await connection.execute(text("SELECT 1"))

        return {
            "status": "success",
            "message": "FastAPI connected to PostgreSQL",
            "database": "livestock"
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }