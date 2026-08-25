from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.utils.dependencies import get_db
from app.services.containment_service import ContainmentService
from app.schemas.containment import (
    ContainmentPlanCreate,
    ContainmentPlanStatusUpdate,
    ContainmentPlanResponse,
    ContainmentPlanListResponse,
    VaccinationPlanCreate,
    VaccinationPlanStatusUpdate,
    VaccinationPlanResponse,
    ResourceAllocationCreate,
    ResourceAllocationStatusUpdate,
    ResourceAllocationResponse,
    AffectedAreaResponse,
    ContainmentSummaryResponse,
)

router = APIRouter(
    prefix="/api/government/containment",
    tags=["Government Containment"],
)


@router.post(
    "/plans",
    response_model=ContainmentPlanResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create Government Containment Plan",
    description="Creates a new decision-support containment plan linked to an identified disease outbreak.",
)
async def create_plan(
    payload: ContainmentPlanCreate,
    db: AsyncSession = Depends(get_db),
):
    return await ContainmentService.create_containment_plan(db=db, payload=payload)


@router.get(
    "/plans",
    response_model=ContainmentPlanListResponse,
    status_code=status.HTTP_200_OK,
    summary="List Containment Plans with Filters & Pagination",
    description="Retrieves a paginated list of government containment plans with filtering by outbreak, status, priority, and district.",
)
async def list_plans(
    outbreak_id: Optional[str] = Query(
        None,
        description="Filter by linked Outbreak ID code (e.g. 'OUTBREAK-2026-LSD-001')",
    ),
    status_filter: Optional[str] = Query(
        None,
        alias="status",
        description="Filter by plan status ('PLANNED', 'ACTIVE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')",
    ),
    priority: Optional[str] = Query(
        None,
        description="Filter by priority level ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')",
    ),
    district: Optional[str] = Query(
        None,
        description="Filter by affected district name",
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
    return await ContainmentService.get_containment_plans_paginated(
        db=db,
        outbreak_id=outbreak_id,
        status_filter=status_filter,
        priority=priority,
        district=district,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/plans/{plan_id}",
    response_model=ContainmentPlanResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Containment Plan Details",
    description="Retrieves complete details of a containment plan including linked resources and vaccination plans.",
)
async def get_plan(
    plan_id: str,
    db: AsyncSession = Depends(get_db),
):
    plan = await ContainmentService.get_containment_plan_by_id(db=db, plan_id=plan_id)
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{plan_id}' was not found.",
        )
    return plan


@router.patch(
    "/plans/{plan_id}/status",
    response_model=ContainmentPlanResponse,
    status_code=status.HTTP_200_OK,
    summary="Update Containment Plan Status",
    description="Updates the lifecycle status of a containment plan (PLANNED, ACTIVE, IN_PROGRESS, COMPLETED, CANCELLED).",
)
async def update_plan_status(
    plan_id: str,
    payload: ContainmentPlanStatusUpdate,
    db: AsyncSession = Depends(get_db),
):
    updated = await ContainmentService.update_containment_plan_status(
        db=db,
        plan_id=plan_id,
        new_status=payload.status.value,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{plan_id}' was not found.",
        )
    return updated


@router.get(
    "/plans/{plan_id}/affected-area",
    response_model=AffectedAreaResponse,
    status_code=status.HTTP_200_OK,
    summary="Calculate Affected Containment Area & Linked Cases",
    description="Calculates geographic containment zone surface area (pi * r^2) and identifies clinical cases & farms within the radius.",
)
async def get_affected_area(
    plan_id: str,
    db: AsyncSession = Depends(get_db),
):
    affected = await ContainmentService.calculate_affected_area(db=db, plan_id=plan_id)
    if not affected:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{plan_id}' was not found.",
        )
    return affected


@router.post(
    "/plans/{plan_id}/vaccination",
    response_model=VaccinationPlanResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create Ring Vaccination Plan",
    description="Creates a targeted ring vaccination schedule linked to a containment zone.",
)
async def create_vaccination(
    plan_id: str,
    payload: VaccinationPlanCreate,
    db: AsyncSession = Depends(get_db),
):
    return await ContainmentService.create_vaccination_plan(
        db=db,
        plan_id=plan_id,
        payload=payload,
    )


@router.patch(
    "/vaccination/{vaccination_plan_id}/status",
    response_model=VaccinationPlanResponse,
    status_code=status.HTTP_200_OK,
    summary="Update Vaccination Plan Status",
    description="Updates status of a vaccination plan (PLANNED, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED).",
)
async def update_vaccination_status(
    vaccination_plan_id: str,
    payload: VaccinationPlanStatusUpdate,
    db: AsyncSession = Depends(get_db),
):
    updated = await ContainmentService.update_vaccination_plan_status(
        db=db,
        vaccination_plan_id=vaccination_plan_id,
        new_status=payload.status.value,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Vaccination plan '{vaccination_plan_id}' was not found.",
        )
    return updated


@router.post(
    "/plans/{plan_id}/resources",
    response_model=ResourceAllocationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Allocate Resources to Containment Plan",
    description="Allocates critical government resources (Vaccine, Vets, Field Workers, Vehicles, Supplies) to a containment zone.",
)
async def create_resource(
    plan_id: str,
    payload: ResourceAllocationCreate,
    db: AsyncSession = Depends(get_db),
):
    return await ContainmentService.create_resource_allocation(
        db=db,
        plan_id=plan_id,
        payload=payload,
    )


@router.get(
    "/plans/{plan_id}/resources",
    response_model=List[ResourceAllocationResponse],
    status_code=status.HTTP_200_OK,
    summary="List Resources for Containment Plan",
    description="Lists all allocated and requested resources for a containment plan with remaining quantities calculated.",
)
async def list_resources(
    plan_id: str,
    db: AsyncSession = Depends(get_db),
):
    resources = await ContainmentService.get_plan_resources(db=db, plan_id=plan_id)
    if resources is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{plan_id}' was not found.",
        )
    return resources


@router.patch(
    "/resources/{resource_id}/status",
    response_model=ResourceAllocationResponse,
    status_code=status.HTTP_200_OK,
    summary="Update Resource Allocation Status",
    description="Updates status of a resource allocation (REQUESTED, ALLOCATED, IN_TRANSIT, DELIVERED, COMPLETED, CANCELLED).",
)
async def update_resource_status(
    resource_id: str,
    payload: ResourceAllocationStatusUpdate,
    db: AsyncSession = Depends(get_db),
):
    updated = await ContainmentService.update_resource_status(
        db=db,
        resource_id=resource_id,
        new_status=payload.status.value,
    )
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Resource allocation '{resource_id}' was not found.",
        )
    return updated


@router.get(
    "/plans/{plan_id}/summary",
    response_model=ContainmentSummaryResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Containment Plan Summary",
    description="Provides an aggregated summary of containment zone parameters, vaccination targets, and resource shortages.",
)
async def get_summary(
    plan_id: str,
    db: AsyncSession = Depends(get_db),
):
    summary = await ContainmentService.get_containment_summary(db=db, plan_id=plan_id)
    if not summary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{plan_id}' was not found.",
        )
    return summary
