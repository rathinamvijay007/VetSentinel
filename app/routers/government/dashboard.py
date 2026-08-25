from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.utils.dependencies import get_db
from app.services.dashboard_service import DashboardService
from app.schemas.dashboard import (
    DashboardOverviewResponse,
    DashboardOutbreaksResponse,
    DashboardAlertsResponse,
    DashboardDistrictsResponse,
    DashboardDiseasesResponse,
    DashboardInterventionsResponse,
)

router = APIRouter(
    prefix="/api/government/dashboard",
    tags=["Government Dashboard"],
)


@router.get(
    "/overview",
    response_model=DashboardOverviewResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Command Center Overview Metrics",
    description="Calculates live situation-room metrics across outbreaks, cases, geography, containment plans, ring vaccination, and resource shortages.",
)
async def get_overview(
    db: AsyncSession = Depends(get_db),
):
    return await DashboardService.get_dashboard_overview(db=db)


@router.get(
    "/outbreaks",
    response_model=DashboardOutbreaksResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Active Outbreaks by Priority",
    description="Retrieves active and monitoring outbreaks ranked by decision-support risk priority (CRITICAL -> HIGH -> MEDIUM -> LOW).",
)
async def get_active_outbreaks(
    db: AsyncSession = Depends(get_db),
):
    return await DashboardService.get_active_outbreaks_summary(db=db)


@router.get(
    "/alerts",
    response_model=DashboardAlertsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Priority Decision-Support Alerts",
    description="Generates real-time advisory alerts regarding high-risk outbreaks, resource shortfalls, and pending containment actions.",
)
async def get_alerts(
    db: AsyncSession = Depends(get_db),
):
    return await DashboardService.get_priority_alerts(db=db)


@router.get(
    "/districts",
    response_model=DashboardDistrictsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get District-Level Disease Status",
    description="Aggregates case concentrations, active clusters, containment zones, and vaccination targets per district, sorted by risk.",
)
async def get_districts(
    db: AsyncSession = Depends(get_db),
):
    return await DashboardService.get_district_status(db=db)


@router.get(
    "/diseases",
    response_model=DashboardDiseasesResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Disease Breakdown & Outbreak Count",
    description="Groups case counts, affected farms, active outbreaks, and high-risk clusters by livestock disease type.",
)
async def get_diseases(
    db: AsyncSession = Depends(get_db),
):
    return await DashboardService.get_disease_summary(db=db)


@router.get(
    "/interventions",
    response_model=DashboardInterventionsResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Comprehensive Intervention Status",
    description="Provides status counts across Containment Plans, Ring Vaccination Drives, and Resource Logistics.",
)
async def get_interventions(
    db: AsyncSession = Depends(get_db),
):
    return await DashboardService.get_intervention_status(db=db)


@router.get(
    "/refresh",
    response_model=DashboardOverviewResponse,
    status_code=status.HTTP_200_OK,
    summary="Refresh Command Center Dashboard",
    description="Recalculates and returns the latest live dashboard overview state directly from PostgreSQL.",
)
async def refresh_dashboard(
    db: AsyncSession = Depends(get_db),
):
    return await DashboardService.refresh_dashboard(db=db)
