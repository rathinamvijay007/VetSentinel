from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.containment import (
    ContainmentPlanCreate,
    ContainmentPlanResponse,
    ContainmentPlanDetailResponse,
    ContainmentPlanListResponse,
    ContainmentMapResponse,
    ContainmentStatusUpdate,
)
from app.services.containment_service import (
    create_containment_plan,
    list_containment_plans,
    get_containment_plan_detail,
    get_containment_map,
    update_containment_status,
    recalculate_containment_plan,
)
from app.utils.dependencies import get_db

router = APIRouter(prefix="/api/government/containment", tags=["Government Containment"])


@router.post("/plans", response_model=ContainmentPlanResponse, status_code=status.HTTP_201_CREATED)
async def create_plan(
    data: ContainmentPlanCreate,
    db: AsyncSession = Depends(get_db),
):
    """
    Generate a new DRAFT Containment & Ring Vaccination Plan for an active disease outbreak.
    Identifies surrounding farms, calculates animal herd vaccination rates, and estimates required resources.
    """
    return await create_containment_plan(db=db, data=data)


@router.get("/plans", response_model=ContainmentPlanListResponse)
async def get_plans(
    outbreak_id: Optional[str] = Query(None, description="Filter by Outbreak ID (e.g. OB-001)"),
    status: Optional[str] = Query(None, description="Filter by status (DRAFT, PENDING_APPROVAL, APPROVED, ACTIVE, COMPLETED)"),
    district: Optional[str] = Query(None, description="Filter by administrative district"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Page size"),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve a paginated list of containment plans with optional filtering.
    """
    return await list_containment_plans(
        db=db,
        outbreak_id=outbreak_id,
        status_filter=status,
        district_filter=district,
        page=page,
        page_size=page_size,
    )


@router.get("/plans/{containment_id}", response_model=ContainmentPlanDetailResponse)
async def get_plan_detail(
    containment_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Inspect a containment plan in detail, including outbreak metrics, resource projections, and affected farm lists.
    """
    return await get_containment_plan_detail(db=db, containment_id=containment_id)


@router.get("/plans/{containment_id}/map", response_model=ContainmentMapResponse)
async def get_plan_map(
    containment_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve geographical center, radius, and farm coordinate points for containment ring map visualization.
    """
    return await get_containment_map(db=db, containment_id=containment_id)


@router.patch("/plans/{containment_id}/status", response_model=ContainmentPlanResponse)
async def patch_plan_status(
    containment_id: str,
    data: ContainmentStatusUpdate,
    db: AsyncSession = Depends(get_db),
):
    """
    Update the operational or approval status of a containment plan (DRAFT, PENDING_APPROVAL, APPROVED, ACTIVE, COMPLETED).
    """
    return await update_containment_status(db=db, containment_id=containment_id, new_status=data.status)


@router.post("/plans/{containment_id}/recalculate", response_model=ContainmentPlanResponse)
async def recalculate_plan(
    containment_id: str,
    db: AsyncSession = Depends(get_db),
):
    """
    Recalculate surrounding farms, animals, vaccine doses, and resource requirements using latest database records.
    """
    return await recalculate_containment_plan(db=db, containment_id=containment_id)
