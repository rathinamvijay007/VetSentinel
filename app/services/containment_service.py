"""
M9 Containment & Intervention Service for VetSentinel.
Implements Government decision-support workflows for Ring Containment,
Geographic Affected Area Estimation, Ring Vaccination Planning,
Resource Allocation tracking, and Containment Summaries.

DISCLAIMER: This is a software decision-support planning system for the Smart India Hackathon.
Containment boundaries, mathematical radius calculations, and resource allocations are
administrative simulations and do not constitute autonomous clinical or statutory mandates.
"""
import math
from datetime import datetime, timezone
from typing import List, Optional, Tuple
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, desc

from app.models.outbreak import Outbreak
from app.models.containment import ContainmentPlan, VaccinationPlan, ResourceAllocation
from app.models.case import Case
from app.services.outbreak_service import OutbreakService
from app.schemas.outbreak import OutbreakCenter
from app.schemas.containment import (
    ContainmentPlanCreate,
    ContainmentPlanResponse,
    ContainmentPlanListResponse,
    VaccinationPlanCreate,
    VaccinationPlanResponse,
    ResourceAllocationCreate,
    ResourceAllocationResponse,
    AffectedCaseItem,
    AffectedAreaResponse,
    ContainmentSummaryVaccination,
    ContainmentSummaryResources,
    ContainmentSummaryResponse,
)


class ContainmentService:
    """
    Service Layer for M9 Government Containment & Intervention.
    """

    @classmethod
    async def _find_plan_orm(cls, db: AsyncSession, plan_id: str) -> Optional[ContainmentPlan]:
        """
        Helper to find a ContainmentPlan by plan_id code or integer PK.
        """
        stmt = select(ContainmentPlan).where(
            or_(
                ContainmentPlan.plan_id == plan_id.strip(),
                ContainmentPlan.id == int(plan_id) if plan_id.isdigit() else False,
            )
        )
        res = await db.execute(stmt)
        return res.scalar_one_or_none()

    @classmethod
    async def _format_plan_response(cls, plan: ContainmentPlan) -> ContainmentPlanResponse:
        """
        Formats a ContainmentPlan ORM entity into a clean Pydantic response.
        """
        resources_list = []
        for r in plan.resources or []:
            remaining = max(0, r.quantity_required - r.quantity_allocated)
            resources_list.append(
                ResourceAllocationResponse(
                    id=r.id,
                    resource_id=r.resource_id,
                    plan_id=plan.plan_id,
                    resource_type=r.resource_type,
                    quantity_required=r.quantity_required,
                    quantity_allocated=r.quantity_allocated,
                    remaining_quantity=remaining,
                    district=r.district,
                    priority=r.priority,
                    status=r.status,
                    created_at=r.created_at,
                    updated_at=r.updated_at,
                )
            )

        vaccination_list = []
        for v in plan.vaccination_plans or []:
            vaccination_list.append(
                VaccinationPlanResponse(
                    id=v.id,
                    vaccination_plan_id=v.vaccination_plan_id,
                    plan_id=plan.plan_id,
                    vaccine_name=v.vaccine_name,
                    target_radius_km=v.target_radius_km,
                    target_population=v.target_population,
                    priority=v.priority,
                    planned_date=v.planned_date,
                    status=v.status,
                    created_at=v.created_at,
                    updated_at=v.updated_at,
                )
            )

        outbreak_code = plan.outbreak.outbreak_id if plan.outbreak else f"OB-{plan.outbreak_id}"

        return ContainmentPlanResponse(
            id=plan.id,
            plan_id=plan.plan_id,
            outbreak_id=outbreak_code,
            plan_name=plan.plan_name,
            strategy=plan.strategy,
            radius_km=plan.radius_km,
            priority=plan.priority,
            status=plan.status,
            notes=plan.notes,
            created_at=plan.created_at,
            updated_at=plan.updated_at,
            resources=resources_list,
            vaccination_plan=vaccination_list,
        )

    # ==========================================================================
    # M9.1 - M9.4 CONTAINMENT PLAN CRUD
    # ==========================================================================
    @classmethod
    async def create_containment_plan(
        cls,
        db: AsyncSession,
        payload: ContainmentPlanCreate,
    ) -> ContainmentPlanResponse:
        """
        Creates a new government containment plan linked to an existing outbreak.
        """
        # 1. Validate outbreak exists
        outbreak_stmt = select(Outbreak).where(
            or_(
                Outbreak.outbreak_id == payload.outbreak_id.strip(),
                Outbreak.id == int(payload.outbreak_id) if payload.outbreak_id.isdigit() else False,
            )
        )
        outbreak_res = await db.execute(outbreak_stmt)
        outbreak = outbreak_res.scalar_one_or_none()
        if not outbreak:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Outbreak '{payload.outbreak_id}' was not found.",
            )

        # 2. Generate Plan ID code
        count_res = await db.execute(select(func.count(ContainmentPlan.id)))
        total_count = count_res.scalar() or 0
        plan_code = f"CP-{total_count + 1:03d}"

        plan = ContainmentPlan(
            plan_id=plan_code,
            outbreak_id=outbreak.id,
            plan_name=payload.plan_name,
            strategy=payload.strategy.value,
            radius_km=payload.radius_km,
            priority=payload.priority.value,
            status="PLANNED",
            notes=payload.notes,
        )
        db.add(plan)
        await db.commit()
        await db.refresh(plan)

        return await cls._format_plan_response(plan)

    @classmethod
    async def get_containment_plans_paginated(
        cls,
        db: AsyncSession,
        outbreak_id: Optional[str] = None,
        status_filter: Optional[str] = None,
        priority: Optional[str] = None,
        district: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> ContainmentPlanListResponse:
        """
        Retrieves paginated list of containment plans with dynamic filtering.
        """
        page = max(1, page)
        page_size = max(1, min(page_size, 100))

        query = select(ContainmentPlan).join(ContainmentPlan.outbreak)

        if outbreak_id:
            query = query.where(
                or_(
                    Outbreak.outbreak_id == outbreak_id.strip(),
                    ContainmentPlan.outbreak_id == int(outbreak_id) if outbreak_id.isdigit() else False,
                )
            )

        if status_filter:
            query = query.where(func.upper(ContainmentPlan.status) == status_filter.strip().upper())

        if priority:
            query = query.where(func.upper(ContainmentPlan.priority) == priority.strip().upper())

        if district:
            query = query.where(ContainmentPlan.plan_name.ilike(f"%{district.strip()}%"))

        count_stmt = select(func.count()).select_from(query.subquery())
        total_res = await db.execute(count_stmt)
        total = total_res.scalar() or 0

        offset = (page - 1) * page_size
        paged_stmt = query.order_by(desc(ContainmentPlan.created_at)).offset(offset).limit(page_size)
        res = await db.execute(paged_stmt)
        plans = res.scalars().all()

        items = [await cls._format_plan_response(p) for p in plans]
        total_pages = math.ceil(total / page_size) if total > 0 else 1

        return ContainmentPlanListResponse(
            items=items,
            page=page,
            page_size=page_size,
            total=total,
            total_pages=total_pages,
        )

    @classmethod
    async def get_containment_plan_by_id(
        cls,
        db: AsyncSession,
        plan_id: str,
    ) -> Optional[ContainmentPlanResponse]:
        """
        Retrieves a single containment plan with associated resources and vaccination plans.
        """
        plan = await cls._find_plan_orm(db, plan_id)
        if not plan:
            return None
        return await cls._format_plan_response(plan)

    @classmethod
    async def update_containment_plan_status(
        cls,
        db: AsyncSession,
        plan_id: str,
        new_status: str,
    ) -> Optional[ContainmentPlanResponse]:
        """
        Updates the status of a containment plan (PLANNED, ACTIVE, IN_PROGRESS, COMPLETED, CANCELLED).
        """
        plan = await cls._find_plan_orm(db, plan_id)
        if not plan:
            return None

        plan.status = new_status.strip().upper()
        plan.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(plan)

        return await cls._format_plan_response(plan)

    # ==========================================================================
    # M9.5 - M9.6 RING CONTAINMENT & AFFECTED AREA
    # ==========================================================================
    @classmethod
    async def calculate_affected_area(
        cls,
        db: AsyncSession,
        plan_id: str,
    ) -> Optional[AffectedAreaResponse]:
        """
        Calculates geometric affected area (pi * r^2) and identifies cases & farms within the radius.
        """
        plan = await cls._find_plan_orm(db, plan_id)
        if not plan:
            return None

        outbreak = plan.outbreak
        center_lat = outbreak.center_latitude
        center_lon = outbreak.center_longitude
        radius = plan.radius_km

        # Geometric area: pi * r^2
        estimated_area = round(math.pi * (radius ** 2), 2)

        # Query cases with valid coordinates
        case_stmt = select(Case).where(
            Case.latitude.isnot(None),
            Case.longitude.isnot(None),
            func.upper(Case.status).notin_(["RESOLVED", "CLOSED", "RECOVERED"])
        )
        res = await db.execute(case_stmt)
        cases = res.scalars().all()

        affected_cases_list: List[AffectedCaseItem] = []
        affected_farmer_ids = set()

        for c in cases:
            dist = OutbreakService.calculate_distance_km(center_lat, center_lon, c.latitude, c.longitude)
            if dist <= radius:
                affected_cases_list.append(
                    AffectedCaseItem(
                        case_id=f"CASE-{c.id:04d}" if not hasattr(c, "case_id") or not c.case_id else str(c.case_id),
                        latitude=c.latitude,
                        longitude=c.longitude,
                        distance_km=round(dist, 2),
                        status=c.status,
                        severity=outbreak.risk,
                    )
                )
                if hasattr(c, "farmer_id") and c.farmer_id:
                    affected_farmer_ids.add(c.farmer_id)

        affected_cases_list.sort(key=lambda x: x.distance_km)
        affected_farms_count = len(affected_farmer_ids) if affected_farmer_ids else len(affected_cases_list)

        return AffectedAreaResponse(
            plan_id=plan.plan_id,
            center=OutbreakCenter(latitude=center_lat, longitude=center_lon),
            radius_km=radius,
            estimated_area_km2=estimated_area,
            affected_cases=len(affected_cases_list),
            affected_farms=affected_farms_count,
            cases=affected_cases_list,
        )

    # ==========================================================================
    # M9.7 - M9.8 RING VACCINATION PLANNER
    # ==========================================================================
    @classmethod
    async def create_vaccination_plan(
        cls,
        db: AsyncSession,
        plan_id: str,
        payload: VaccinationPlanCreate,
    ) -> VaccinationPlanResponse:
        """
        Creates a government vaccination plan associated with a containment plan.
        """
        plan = await cls._find_plan_orm(db, plan_id)
        if not plan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Containment plan '{plan_id}' was not found.",
            )

        count_res = await db.execute(select(func.count(VaccinationPlan.id)))
        total_count = count_res.scalar() or 0
        vax_code = f"VP-{total_count + 1:03d}"

        vax = VaccinationPlan(
            vaccination_plan_id=vax_code,
            plan_id=plan.id,
            vaccine_name=payload.vaccine_name,
            target_radius_km=payload.target_radius_km,
            target_population=payload.target_population,
            priority=payload.priority.value,
            planned_date=payload.planned_date,
            status="PLANNED",
        )
        db.add(vax)
        await db.commit()
        await db.refresh(vax)

        return VaccinationPlanResponse(
            id=vax.id,
            vaccination_plan_id=vax.vaccination_plan_id,
            plan_id=plan.plan_id,
            vaccine_name=vax.vaccine_name,
            target_radius_km=vax.target_radius_km,
            target_population=vax.target_population,
            priority=vax.priority,
            planned_date=vax.planned_date,
            status=vax.status,
            created_at=vax.created_at,
            updated_at=vax.updated_at,
        )

    @classmethod
    async def update_vaccination_plan_status(
        cls,
        db: AsyncSession,
        vaccination_plan_id: str,
        new_status: str,
    ) -> Optional[VaccinationPlanResponse]:
        """
        Updates status of a vaccination plan (PLANNED, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED).
        """
        stmt = select(VaccinationPlan).where(
            or_(
                VaccinationPlan.vaccination_plan_id == vaccination_plan_id.strip(),
                VaccinationPlan.id == int(vaccination_plan_id) if vaccination_plan_id.isdigit() else False,
            )
        )
        res = await db.execute(stmt)
        vax = res.scalar_one_or_none()
        if not vax:
            return None

        vax.status = new_status.strip().upper()
        vax.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(vax)

        plan = vax.plan
        plan_code = plan.plan_id if plan else f"CP-{vax.plan_id}"

        return VaccinationPlanResponse(
            id=vax.id,
            vaccination_plan_id=vax.vaccination_plan_id,
            plan_id=plan_code,
            vaccine_name=vax.vaccine_name,
            target_radius_km=vax.target_radius_km,
            target_population=vax.target_population,
            priority=vax.priority,
            planned_date=vax.planned_date,
            status=vax.status,
            created_at=vax.created_at,
            updated_at=vax.updated_at,
        )

    # ==========================================================================
    # M9.9 - M9.11 RESOURCE ALLOCATION
    # ==========================================================================
    @classmethod
    async def create_resource_allocation(
        cls,
        db: AsyncSession,
        plan_id: str,
        payload: ResourceAllocationCreate,
    ) -> ResourceAllocationResponse:
        """
        Allocates resources (Vaccine, Vets, Field Workers, Vehicles, Supplies) to a containment plan.
        """
        plan = await cls._find_plan_orm(db, plan_id)
        if not plan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Containment plan '{plan_id}' was not found.",
            )

        count_res = await db.execute(select(func.count(ResourceAllocation.id)))
        total_count = count_res.scalar() or 0
        res_code = f"RES-{total_count + 1:03d}"

        resource = ResourceAllocation(
            resource_id=res_code,
            plan_id=plan.id,
            resource_type=payload.resource_type.value,
            quantity_required=payload.quantity_required,
            quantity_allocated=payload.quantity_allocated,
            district=payload.district,
            priority=payload.priority.value,
            status="ALLOCATED" if payload.quantity_allocated > 0 else "REQUESTED",
        )
        db.add(resource)
        await db.commit()
        await db.refresh(resource)

        remaining = max(0, resource.quantity_required - resource.quantity_allocated)

        return ResourceAllocationResponse(
            id=resource.id,
            resource_id=resource.resource_id,
            plan_id=plan.plan_id,
            resource_type=resource.resource_type,
            quantity_required=resource.quantity_required,
            quantity_allocated=resource.quantity_allocated,
            remaining_quantity=remaining,
            district=resource.district,
            priority=resource.priority,
            status=resource.status,
            created_at=resource.created_at,
            updated_at=resource.updated_at,
        )

    @classmethod
    async def get_plan_resources(
        cls,
        db: AsyncSession,
        plan_id: str,
    ) -> Optional[List[ResourceAllocationResponse]]:
        """
        Retrieves all resource allocations for a containment plan with remaining quantities calculated.
        """
        plan = await cls._find_plan_orm(db, plan_id)
        if not plan:
            return None

        stmt = select(ResourceAllocation).where(ResourceAllocation.plan_id == plan.id).order_by(ResourceAllocation.id.asc())
        res = await db.execute(stmt)
        resources = res.scalars().all()

        return [
            ResourceAllocationResponse(
                id=r.id,
                resource_id=r.resource_id,
                plan_id=plan.plan_id,
                resource_type=r.resource_type,
                quantity_required=r.quantity_required,
                quantity_allocated=r.quantity_allocated,
                remaining_quantity=max(0, r.quantity_required - r.quantity_allocated),
                district=r.district,
                priority=r.priority,
                status=r.status,
                created_at=r.created_at,
                updated_at=r.updated_at,
            )
            for r in resources
        ]

    @classmethod
    async def update_resource_status(
        cls,
        db: AsyncSession,
        resource_id: str,
        new_status: str,
    ) -> Optional[ResourceAllocationResponse]:
        """
        Updates status of a resource allocation (REQUESTED, ALLOCATED, IN_TRANSIT, DELIVERED, COMPLETED, CANCELLED).
        """
        stmt = select(ResourceAllocation).where(
            or_(
                ResourceAllocation.resource_id == resource_id.strip(),
                ResourceAllocation.id == int(resource_id) if resource_id.isdigit() else False,
            )
        )
        res = await db.execute(stmt)
        r = res.scalar_one_or_none()
        if not r:
            return None

        r.status = new_status.strip().upper()
        r.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(r)

        plan = r.plan
        plan_code = plan.plan_id if plan else f"CP-{r.plan_id}"
        remaining = max(0, r.quantity_required - r.quantity_allocated)

        return ResourceAllocationResponse(
            id=r.id,
            resource_id=r.resource_id,
            plan_id=plan_code,
            resource_type=r.resource_type,
            quantity_required=r.quantity_required,
            quantity_allocated=r.quantity_allocated,
            remaining_quantity=remaining,
            district=r.district,
            priority=r.priority,
            status=r.status,
            created_at=r.created_at,
            updated_at=r.updated_at,
        )

    # ==========================================================================
    # M9.12 CONTAINMENT SUMMARY
    # ==========================================================================
    @classmethod
    async def get_containment_summary(
        cls,
        db: AsyncSession,
        plan_id: str,
    ) -> Optional[ContainmentSummaryResponse]:
        """
        Provides a combined summary view of plan parameters, affected area, vaccination, and resources.
        """
        plan = await cls._find_plan_orm(db, plan_id)
        if not plan:
            return None

        outbreak = plan.outbreak
        center_lat = outbreak.center_latitude
        center_lon = outbreak.center_longitude
        radius = plan.radius_km

        # Calculate affected cases & farms
        case_stmt = select(Case).where(
            Case.latitude.isnot(None),
            Case.longitude.isnot(None),
            func.upper(Case.status).notin_(["RESOLVED", "CLOSED", "RECOVERED"])
        )
        res = await db.execute(case_stmt)
        cases = res.scalars().all()

        affected_cases = 0
        affected_farms_set = set()
        for c in cases:
            if OutbreakService.calculate_distance_km(center_lat, center_lon, c.latitude, c.longitude) <= radius:
                affected_cases += 1
                if hasattr(c, "farmer_id") and c.farmer_id:
                    affected_farms_set.add(c.farmer_id)

        affected_farms = len(affected_farms_set) if affected_farms_set else affected_cases

        # Vaccination summary
        vax_summary = None
        if plan.vaccination_plans:
            latest_vax = plan.vaccination_plans[-1]
            total_target = sum(v.target_population for v in plan.vaccination_plans)
            vax_summary = ContainmentSummaryVaccination(
                target_population=total_target,
                status=latest_vax.status,
            )

        # Resource summary
        total_req = sum(r.quantity_required for r in plan.resources or [])
        total_alloc = sum(r.quantity_allocated for r in plan.resources or [])
        total_rem = max(0, total_req - total_alloc)

        return ContainmentSummaryResponse(
            plan_id=plan.plan_id,
            outbreak_id=outbreak.outbreak_id,
            status=plan.status,
            priority=plan.priority,
            affected_cases=affected_cases,
            affected_farms=affected_farms,
            radius_km=radius,
            vaccination=vax_summary,
            resources=ContainmentSummaryResources(
                required=total_req,
                allocated=total_alloc,
                remaining=total_rem,
            ),
        )
