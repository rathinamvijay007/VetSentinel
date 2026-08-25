from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.heatmap import (
    HeatmapResponse,
    HeatmapDistrictSummaryResponse,
    HeatmapHotspotsResponse,
    GeoJSONFeatureCollection,
)
from app.services.heatmap_service import (
    get_heatmap_data,
    get_district_summary,
    get_hotspots,
    get_geojson_features,
)
from app.utils.dependencies import get_db

router = APIRouter(prefix="/api/government/heatmap", tags=["Government Heatmap"])


@router.get("", response_model=HeatmapResponse)
async def get_heatmap(
    disease: Optional[str] = Query(None, description="Filter by disease name"),
    district: Optional[str] = Query(None, description="Filter by administrative district"),
    status: Optional[str] = Query(None, description="Filter by case status"),
    risk: Optional[str] = Query(None, description="Filter by risk level (LOW, MEDIUM, HIGH, CRITICAL)"),
    days: int = Query(30, ge=1, le=365, description="Time window in days (1-365, default 30)"),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve spatial disease-intensity points and summary metrics based on verified livestock cases.
    Aggregates cases into deterministic geographic cells with normalized intensity scores [0.0 - 1.0].
    """
    return await get_heatmap_data(
        db=db,
        disease=disease,
        district=district,
        status_filter=status,
        risk_filter=risk,
        days=days,
    )


@router.get("/summary", response_model=HeatmapDistrictSummaryResponse)
async def get_heatmap_district_summary(
    disease: Optional[str] = Query(None, description="Filter by disease name"),
    status: Optional[str] = Query(None, description="Filter by case status"),
    risk: Optional[str] = Query(None, description="Filter by risk level (LOW, MEDIUM, HIGH, CRITICAL)"),
    days: int = Query(30, ge=1, le=365, description="Time window in days (1-365, default 30)"),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve administrative district-level disease summary and spatial intensity rankings.
    """
    return await get_district_summary(
        db=db,
        disease=disease,
        status_filter=status,
        risk_filter=risk,
        days=days,
    )


@router.get("/hotspots", response_model=HeatmapHotspotsResponse)
async def get_heatmap_hotspots(
    limit: int = Query(10, ge=1, le=50, description="Maximum number of hotspots to return (1-50, default 10)"),
    disease: Optional[str] = Query(None, description="Filter by disease name"),
    district: Optional[str] = Query(None, description="Filter by administrative district"),
    status: Optional[str] = Query(None, description="Filter by case status"),
    risk: Optional[str] = Query(None, description="Filter by risk level (LOW, MEDIUM, HIGH, CRITICAL)"),
    days: int = Query(30, ge=1, le=365, description="Time window in days (1-365, default 30)"),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve top ranked high-intensity disease hotspot cells.
    """
    return await get_hotspots(
        db=db,
        limit=limit,
        disease=disease,
        district=district,
        status_filter=status,
        risk_filter=risk,
        days=days,
    )


@router.get("/geojson", response_model=GeoJSONFeatureCollection)
async def get_heatmap_geojson(
    disease: Optional[str] = Query(None, description="Filter by disease name"),
    district: Optional[str] = Query(None, description="Filter by administrative district"),
    status: Optional[str] = Query(None, description="Filter by case status"),
    risk: Optional[str] = Query(None, description="Filter by risk level (LOW, MEDIUM, HIGH, CRITICAL)"),
    days: int = Query(30, ge=1, le=365, description="Time window in days (1-365, default 30)"),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve heatmap data as a standard GeoJSON FeatureCollection with [longitude, latitude] coordinates.
    """
    return await get_geojson_features(
        db=db,
        disease=disease,
        district=district,
        status_filter=status,
        risk_filter=risk,
        days=days,
    )
