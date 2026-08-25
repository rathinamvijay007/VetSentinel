from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.command_center import (
    CommandCenterOverviewResponse,
    OutbreakSummaryResponse,
    RecentOutbreaksResponse,
    CommandAlertItem,
    InterventionSummaryResponse,
    DistrictCommandResponse,
    CommandTrendsResponse,
    CommandCenterMapResponse,
)
from app.services.command_center_service import (
    get_command_center_overview,
    get_outbreak_summary,
    get_recent_outbreaks,
    get_command_alerts,
    get_intervention_summary,
    get_district_command_view,
    get_command_trends,
    get_command_map_points,
)
from app.utils.dependencies import get_db

router = APIRouter(prefix="/api/government/command-center", tags=["Government Command Center"])


@router.get("/overview", response_model=CommandCenterOverviewResponse)
async def get_overview(
    district: Optional[str] = Query(None, description="Filter overview by administrative district"),
    disease: Optional[str] = Query(None, description="Filter overview by disease name"),
    db: AsyncSession = Depends(get_db),
):
    """
    Consolidated executive overview of outbreaks, clinical cases, and field ring interventions.
    """
    return await get_command_center_overview(db=db, district=district, disease=disease)


@router.get("/outbreak-summary", response_model=OutbreakSummaryResponse)
async def get_outbreaks_summary(
    db: AsyncSession = Depends(get_db),
):
    """
    Outbreak surveillance metrics categorized by disease, risk severity, status, and district.
    """
    return await get_outbreak_summary(db=db)


@router.get("/recent-outbreaks", response_model=RecentOutbreaksResponse)
async def get_recent_outbreaks_list(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Items per page (max 50)"),
    district: Optional[str] = Query(None, description="Filter by district"),
    disease: Optional[str] = Query(None, description="Filter by disease"),
    status: Optional[str] = Query(None, description="Filter by status (ACTIVE, MONITORING, CONTROLLED, CLOSED)"),
    risk: Optional[str] = Query(None, description="Filter by risk (LOW, MEDIUM, HIGH, CRITICAL)"),
    db: AsyncSession = Depends(get_db),
):
    """
    Paginated list of most recently registered outbreaks sorted in descending chronological order.
    """
    return await get_recent_outbreaks(
        db=db,
        page=page,
        page_size=page_size,
        district=district,
        disease=disease,
        status_filter=status,
        risk_filter=risk,
    )


@router.get("/alerts", response_model=List[CommandAlertItem])
async def get_alerts(
    risk: Optional[str] = Query(None, description="Filter by severity level (CRITICAL, HIGH)"),
    district: Optional[str] = Query(None, description="Filter by administrative district"),
    db: AsyncSession = Depends(get_db),
):
    """
    High-priority actionable alerts regarding critical outbreaks and active containment ring deployments.
    """
    return await get_command_alerts(db=db, risk=risk, district=district)


@router.get("/intervention-summary", response_model=InterventionSummaryResponse)
async def get_interventions_summary(
    db: AsyncSession = Depends(get_db),
):
    """
    Operational summary of M9 ring containment plans (active, pending, completed, cancelled).
    """
    return await get_intervention_summary(db=db)


@router.get("/districts", response_model=DistrictCommandResponse)
async def get_district_matrix(
    db: AsyncSession = Depends(get_db),
):
    """
    District-wise operational telemetry matrix of outbreaks, cases, affected farms, and active interventions.
    """
    return await get_district_command_view(db=db)


@router.get("/trends", response_model=CommandTrendsResponse)
async def get_trends(
    days: int = Query(7, ge=1, le=30, description="Surveillance timeline window in days (1 to 30, default 7)"),
    db: AsyncSession = Depends(get_db),
):
    """
    Daily trend analysis of reported cases, confirmed cases, and detected outbreaks over the selected window.
    """
    return await get_command_trends(db=db, days=days)


@router.get("/map", response_model=CommandCenterMapResponse)
async def get_map_points(
    district: Optional[str] = Query(None, description="Filter by district"),
    disease: Optional[str] = Query(None, description="Filter by disease"),
    risk: Optional[str] = Query(None, description="Filter by risk"),
    status: Optional[str] = Query(None, description="Filter by status"),
    db: AsyncSession = Depends(get_db),
):
    """
    Geographic coordinates and status metadata of active outbreaks for dashboard map rendering.
    """
    return await get_command_map_points(
        db=db,
        district=district,
        disease=disease,
        risk=risk,
        status_filter=status,
    )
