from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.utils.dependencies import get_db
from app.services.heatmap_service import HeatmapService
from app.schemas.heatmap import (
    HeatmapResponse,
    HeatmapDistrictSummaryResponse,
    HeatmapHotspotsResponse,
    GeoJSONFeatureCollection,
)

router = APIRouter(
    prefix="/api/government/heatmap",
    tags=["Government Heatmap"],
)


@router.get(
    "",
    response_model=HeatmapResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Disease Heatmap Spatial Intelligence",
    description=(
        "Converts verified and active livestock disease case reports into frontend-ready spatial "
        "disease concentration cells using deterministic geographic grid aggregation (~0.03 deg). "
        "Calculates normalized intensity scores (0.0 to 1.0) and decision-support risk levels."
    ),
)
async def get_heatmap(
    disease: Optional[str] = Query(
        None,
        description="Filter by disease name (e.g. 'Lumpy Skin Disease', 'LSD', 'Foot and Mouth Disease', 'FMD')",
    ),
    district: Optional[str] = Query(
        None,
        description="Filter by affected district name (e.g. 'Ramanagara', 'Kolar')",
    ),
    status_filter: Optional[str] = Query(
        None,
        alias="status",
        description="Filter by case status (e.g. 'CONFIRMED', 'UNDER_TREATMENT', 'OPEN')",
    ),
    risk: Optional[str] = Query(
        None,
        description="Filter by decision-support risk level ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')",
    ),
    days: int = Query(
        30,
        ge=1,
        le=365,
        description="Time window in days to consider cases (default: 30, min: 1, max: 365)",
    ),
    db: AsyncSession = Depends(get_db),
):
    return await HeatmapService.get_heatmap_data(
        db=db,
        disease=disease,
        district=district,
        status=status_filter,
        risk=risk,
        days=days,
    )


@router.get(
    "/summary",
    response_model=HeatmapDistrictSummaryResponse,
    status_code=status.HTTP_200_OK,
    summary="Get District-Level Disease Intensity Summary",
    description="Returns aggregated district-level rollups of case counts, affected farms, risk levels, and intensity ranked highest first.",
)
async def get_district_summary(
    disease: Optional[str] = Query(
        None,
        description="Filter by disease name",
    ),
    district: Optional[str] = Query(
        None,
        description="Filter by district name",
    ),
    status_filter: Optional[str] = Query(
        None,
        alias="status",
        description="Filter by case status",
    ),
    risk: Optional[str] = Query(
        None,
        description="Filter by risk level ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')",
    ),
    days: int = Query(
        30,
        ge=1,
        le=365,
        description="Time window in days (default: 30, max: 365)",
    ),
    db: AsyncSession = Depends(get_db),
):
    return await HeatmapService.get_district_summary(
        db=db,
        disease=disease,
        district=district,
        status=status_filter,
        risk=risk,
        days=days,
    )


@router.get(
    "/hotspots",
    response_model=HeatmapHotspotsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Top Disease Concentration Hotspots",
    description="Retrieves the highest-intensity spatial disease clusters ranked by concentration score.",
)
async def get_top_hotspots(
    disease: Optional[str] = Query(
        None,
        description="Filter by disease name",
    ),
    district: Optional[str] = Query(
        None,
        description="Filter by district name",
    ),
    status_filter: Optional[str] = Query(
        None,
        alias="status",
        description="Filter by case status",
    ),
    risk: Optional[str] = Query(
        None,
        description="Filter by risk level ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')",
    ),
    days: int = Query(
        30,
        ge=1,
        le=365,
        description="Time window in days (default: 30, max: 365)",
    ),
    limit: int = Query(
        10,
        ge=1,
        le=50,
        description="Maximum number of hotspots to return (default: 10, min: 1, max: 50)",
    ),
    db: AsyncSession = Depends(get_db),
):
    return await HeatmapService.get_top_hotspots(
        db=db,
        disease=disease,
        district=district,
        status=status_filter,
        risk=risk,
        days=days,
        limit=limit,
    )


@router.get(
    "/geojson",
    response_model=GeoJSONFeatureCollection,
    status_code=status.HTTP_200_OK,
    summary="Get Disease Heatmap as GeoJSON FeatureCollection",
    description="Returns RFC 7946 compliant GeoJSON FeatureCollection with Point geometries formatted as [longitude, latitude].",
)
async def get_heatmap_geojson(
    disease: Optional[str] = Query(
        None,
        description="Filter by disease name",
    ),
    district: Optional[str] = Query(
        None,
        description="Filter by district name",
    ),
    status_filter: Optional[str] = Query(
        None,
        alias="status",
        description="Filter by case status",
    ),
    risk: Optional[str] = Query(
        None,
        description="Filter by risk level ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')",
    ),
    days: int = Query(
        30,
        ge=1,
        le=365,
        description="Time window in days (default: 30, max: 365)",
    ),
    db: AsyncSession = Depends(get_db),
):
    return await HeatmapService.get_geojson_features(
        db=db,
        disease=disease,
        district=district,
        status=status_filter,
        risk=risk,
        days=days,
    )
