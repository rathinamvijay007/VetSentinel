from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.utils.dependencies import get_db
from app.services.outbreak_service import OutbreakService
from app.schemas.outbreak import (
    OutbreakResponse,
    OutbreakListResponse,
    OutbreakDetailResponse,
    OutbreakTimelineItem,
    OutbreakMapResponse,
    OutbreakStatusUpdate,
    OutbreakRiskUpdate,
    OutbreakDetectionResult,
)

router = APIRouter(
    prefix="/api/government/outbreaks",
    tags=["Government Outbreaks"],
)


@router.post(
    "/detect",
    response_model=OutbreakDetectionResult,
    status_code=status.HTTP_200_OK,
    summary="Trigger Outbreak Detection Engine",
    description=(
        "Executes the M8 spatial-temporal clustering engine on active clinical cases "
        "(Haversine distance <= 5km, Time window <= 7 days, Minimum >= 3 cases). "
        "Creates new outbreak events and updates active clusters idempotently."
    ),
)
async def detect_outbreaks(
    db: AsyncSession = Depends(get_db),
):
    return await OutbreakService.detect_and_persist_outbreaks(db=db)


@router.get(
    "",
    response_model=OutbreakListResponse,
    summary="List Outbreaks with Filtering & Pagination",
    description="Retrieves a paginated list of tracked disease outbreaks with optional filtering by disease, risk, status, and district.",
)
async def get_outbreaks(
    disease: Optional[str] = Query(
        None,
        description="Filter by disease name (e.g. 'LSD', 'FMD', 'Lumpy Skin Disease')",
    ),
    risk: Optional[str] = Query(
        None,
        description="Filter by risk severity level ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')",
    ),
    status_filter: Optional[str] = Query(
        None,
        alias="status",
        description="Filter by outbreak status ('ACTIVE', 'MONITORING', 'CONTROLLED', 'CLOSED')",
    ),
    district: Optional[str] = Query(
        None,
        description="Filter by affected district name (e.g. 'Ramanagara', 'Kolar')",
    ),
    page: int = Query(
        1,
        ge=1,
        description="Page number (1-indexed, default: 1)",
    ),
    page_size: int = Query(
        20,
        ge=1,
        le=100,
        description="Number of records per page (default: 20, max: 100)",
    ),
    db: AsyncSession = Depends(get_db),
):
    return await OutbreakService.get_outbreaks_paginated(
        db=db,
        disease=disease,
        status=status_filter,
        risk=risk,
        district=district,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/{outbreak_id}",
    response_model=OutbreakDetailResponse,
    summary="Get Outbreak Details & Linked Cases",
    description="Retrieves full details for a specific outbreak including its geographic center, stats, and linked case details.",
)
async def get_outbreak(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    outbreak = await OutbreakService.get_outbreak_by_id(db=db, outbreak_id=outbreak_id)
    if not outbreak:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' was not found.",
        )
    return outbreak


@router.get(
    "/{outbreak_id}/timeline",
    response_model=List[OutbreakTimelineItem],
    summary="Get Outbreak Case Timeline",
    description="Retrieves the chronological list of case reports belonging to the outbreak ordered by reported date ascending.",
)
async def get_outbreak_timeline(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    timeline = await OutbreakService.get_outbreak_timeline(db=db, outbreak_id=outbreak_id)
    if timeline is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' was not found.",
        )
    return timeline


@router.get(
    "/{outbreak_id}/map",
    response_model=OutbreakMapResponse,
    summary="Get Outbreak Map Coordinates",
    description="Retrieves geographic coordinates for the outbreak center and its linked cases for frontend map rendering.",
)
async def get_outbreak_map(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    map_data = await OutbreakService.get_outbreak_map_data(db=db, outbreak_id=outbreak_id)
    if map_data is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' was not found.",
        )
    return map_data


@router.patch(
    "/{outbreak_id}/status",
    response_model=OutbreakResponse,
    summary="Update Outbreak Status",
    description="Updates the lifecycle status of an outbreak (ACTIVE, MONITORING, CONTROLLED, CLOSED) and persists to PostgreSQL.",
)
async def update_outbreak_status(
    outbreak_id: str,
    payload: OutbreakStatusUpdate,
    db: AsyncSession = Depends(get_db),
):
    updated = await OutbreakService.update_outbreak_status(
        db=db,
        outbreak_id=outbreak_id,
        new_status=payload.status.value,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' was not found.",
        )
    return updated


@router.patch(
    "/{outbreak_id}/risk",
    response_model=OutbreakResponse,
    summary="Update Outbreak Risk Level (Manual Override)",
    description="Allows government officers to manually update/override the decision-support risk level (LOW, MEDIUM, HIGH, CRITICAL).",
)
async def update_outbreak_risk(
    outbreak_id: str,
    payload: OutbreakRiskUpdate,
    db: AsyncSession = Depends(get_db),
):
    updated = await OutbreakService.update_outbreak_risk(
        db=db,
        outbreak_id=outbreak_id,
        new_risk=payload.risk.value,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' was not found.",
        )
    return updated


@router.post(
    "/{outbreak_id}/refresh",
    response_model=OutbreakResponse,
    summary="Refresh Outbreak Statistics",
    description="Recalculates outbreak metrics (affected farms, animals, confirmed/suspected cases, center coords, time bounds) from linked cases.",
)
async def refresh_outbreak(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    refreshed = await OutbreakService.refresh_outbreak_statistics(
        db=db,
        outbreak_id=outbreak_id,
    )
    if not refreshed:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' was not found.",
        )
    return refreshed
