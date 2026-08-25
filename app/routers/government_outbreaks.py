from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.outbreak import (
    OutbreakResponse,
    OutbreakListResponse,
    OutbreakDetailResponse,
    OutbreakTimelineItem,
    OutbreakMapResponse,
    OutbreakStatusUpdate,
    OutbreakRiskUpdate,
)
from app.services.outbreak_service import (
    get_outbreaks,
    get_outbreak_by_id,
    get_outbreak_timeline,
    get_outbreak_map,
    update_outbreak_status,
    update_outbreak_risk,
    refresh_outbreak_statistics,
)
from app.utils.dependencies import get_db

router = APIRouter(prefix="/api/government/outbreaks", tags=["Government Outbreaks"])


@router.get("", response_model=OutbreakListResponse)
async def list_outbreaks(
    page: int = Query(1, ge=1, description="Page number starting at 1"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page (max 100)"),
    disease: Optional[str] = Query(None, description="Filter by disease name"),
    status: Optional[str] = Query(None, description="Filter by status (ACTIVE, MONITORING, CONTROLLED, CLOSED)"),
    risk: Optional[str] = Query(None, description="Filter by risk level (LOW, MEDIUM, HIGH, CRITICAL)"),
    district: Optional[str] = Query(None, description="Filter by district name"),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve paginated list of outbreaks with optional filtering by disease, status, risk, and district.
    """
    return await get_outbreaks(
        db=db,
        page=page,
        page_size=page_size,
        disease=disease,
        status_filter=status,
        risk_filter=risk,
        district_filter=district,
    )


@router.get("/{outbreak_id}", response_model=OutbreakDetailResponse)
async def get_outbreak(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Inspect a single outbreak including center coordinates, statistics, and linked case details.
    """
    return await get_outbreak_by_id(db=db, outbreak_id=outbreak_id)


@router.get("/{outbreak_id}/timeline", response_model=List[OutbreakTimelineItem])
async def get_timeline(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve chronological timeline of cases for a specific outbreak sorted by reported_at.
    """
    return await get_outbreak_timeline(db=db, outbreak_id=outbreak_id)


@router.get("/{outbreak_id}/map", response_model=OutbreakMapResponse)
async def get_map_data(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve geographic center and linked case coordinates for outbreak visualization.
    """
    return await get_outbreak_map(db=db, outbreak_id=outbreak_id)


@router.patch("/{outbreak_id}/status", response_model=OutbreakResponse)
async def patch_status(
    outbreak_id: str,
    data: OutbreakStatusUpdate,
    db: AsyncSession = Depends(get_db),
):
    """
    Update the operational status of an outbreak (ACTIVE, MONITORING, CONTROLLED, CLOSED).
    """
    return await update_outbreak_status(db=db, outbreak_id=outbreak_id, new_status=data.status)


@router.patch("/{outbreak_id}/risk", response_model=OutbreakResponse)
async def patch_risk(
    outbreak_id: str,
    data: OutbreakRiskUpdate,
    db: AsyncSession = Depends(get_db),
):
    """
    Government manual override for an outbreak's risk level (LOW, MEDIUM, HIGH, CRITICAL).
    """
    return await update_outbreak_risk(db=db, outbreak_id=outbreak_id, new_risk=data.risk)


@router.post("/{outbreak_id}/refresh", response_model=OutbreakResponse)
async def refresh_statistics(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Recalculate and update an existing outbreak's aggregate statistics from its linked cases.
    """
    return await refresh_outbreak_statistics(db=db, outbreak_id=outbreak_id)
