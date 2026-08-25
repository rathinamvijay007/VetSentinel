from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.alert import AlertResponse, AlertReadResponse, SeasonalAdvisoryResponse
from app.services.alert_service import (
    get_farmer_alerts,
    get_alert_by_id,
    mark_alert_as_read,
    get_nearby_disease_alerts,
    get_seasonal_advisories,
)
from app.utils.dependencies import get_current_farmer, get_db

router = APIRouter(tags=["Alerts & Advisories"])


@router.get("/api/alerts", response_model=List[AlertResponse])
async def list_alerts(
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve all relevant alerts for the authenticated farmer, including read status.
    """
    return await get_farmer_alerts(db, current_user.id)


@router.get("/api/alerts/{alert_id}", response_model=AlertResponse)
async def get_alert(
    alert_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Get details of a single alert.
    """
    return await get_alert_by_id(db, alert_id, current_user.id)


@router.put("/api/alerts/{alert_id}/read", response_model=AlertReadResponse)
async def mark_read(
    alert_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Mark an alert as read by the authenticated farmer.
    """
    return await mark_alert_as_read(db, alert_id, current_user.id)


@router.get("/api/disease-alerts/nearby", response_model=List[AlertResponse])
async def list_nearby_disease_alerts(
    latitude: float = Query(..., description="GPS latitude"),
    longitude: float = Query(..., description="GPS longitude"),
    radius_km: float = Query(50.0, description="Radius in km"),
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve nearby disease outbreak alerts filtered by Haversine distance.
    """
    return await get_nearby_disease_alerts(db, current_user.id, latitude, longitude, radius_km)


@router.get("/api/seasonal-advisories", response_model=List[SeasonalAdvisoryResponse])
async def list_seasonal_advisories():
    """
    Retrieve seasonal health and management advisories for livestock.
    """
    return get_seasonal_advisories()
