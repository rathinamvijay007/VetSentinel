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
from app.routers.government_outbreaks import router as government_outbreaks_router
from app.routers.heatmap import router as heatmap_router
from app.routers.containment import router as containment_router
from app.routers.command_center import router as command_center_router
from app.routers.sync import router as sync_router
from fastapi.staticfiles import StaticFiles

load_dotenv()

app = FastAPI(
    title="Farmer Portal API",
    description="Backend API for Farmer Livestock Health Portal and Government Disease Surveillance",
    version="1.0.0"
)

# CORS Configuration
raw_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000")
origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(farmer_router)
app.include_router(animals_router)
app.include_router(cases_router)
app.include_router(ai_router)
app.include_router(vets_router)
app.include_router(appointments_router)
app.include_router(vaccinations_router)
app.include_router(alerts_router)
app.include_router(government_outbreaks_router)
app.include_router(heatmap_router)
app.include_router(containment_router)
app.include_router(command_center_router)
app.include_router(sync_router)

from fastapi.responses import FileResponse

# Mount Static Assets for Direct Root & Relative Path Loading
if os.path.exists("css"):
    app.mount("/css", StaticFiles(directory="css"), name="css")
if os.path.exists("js"):
    app.mount("/js", StaticFiles(directory="js"), name="js")

# Mount Government Frontend Static UI
if os.path.exists("VetSentinel"):
    app.mount("/dashboard-ui", StaticFiles(directory="VetSentinel", html=True), name="vet_sentinel")
elif os.path.exists("index.html"):
    app.mount("/dashboard-ui", StaticFiles(directory=".", html=True), name="root_frontend")


@app.get("/")
async def root():
    if os.path.exists("index.html"):
        return FileResponse("index.html")
    elif os.path.exists("VetSentinel/index.html"):
        return FileResponse("VetSentinel/index.html")
    return {
        "message": "Government Livestock Health Backend is running",
        "version": "1.0.0",
        "docs_url": "/docs",
        "dashboard_ui": "/dashboard-ui"
    }


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "Government Outbreak Management API",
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