"""
M9 Containment & Ring Vaccination Planner Service Layer
-------------------------------------------------------
Calculates spatial containment zones, identifies surrounding livestock farms
within a configurable radius (Haversine distance), determines animal herd vaccination status,
and projects required vaccine doses, veterinary intervention teams, and mobile units.

Decision Support Disclaimer:
---------------------------
Containment radius and resource allocation metrics are deterministic decision-support
parameters for the SIH prototype and do not represent official veterinary policy.
"""

import math
from datetime import datetime, timezone
from typing import List, Optional, Tuple, Dict, Any

from fastapi import HTTPException, status
from sqlalchemy import select, func, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.outbreak import Outbreak, OutbreakCase
from app.models.containment import ContainmentPlan, ContainmentFarm
from app.models.user import User
from app.models.animal import Animal
from app.models.case import Case
from app.models.vaccination import Vaccination
from app.services.vet_service import haversine
from app.schemas.containment import (
    ContainmentPlanCreate,
    ContainmentSummary,
    ContainmentResources,
    ContainmentFarmItem,
    ContainmentPlanResponse,
    ContainmentCenter,
    ContainmentPlanDetailResponse,
    ContainmentPlanListResponse,
    ContainmentMapFarmItem,
    ContainmentMapResponse,
)

# Configurable decision-support prototype constants
VACCINE_DOSES_PER_ANIMAL = 1
ANIMALS_PER_VETERINARY_TEAM = 50
ANIMALS_PER_MOBILE_UNIT = 100


async def _calculate_zone_farms(
    db: AsyncSession,
    center_lat: float,
    center_lng: float,
    radius_km: float,
) -> List[Dict[str, Any]]:
    """
    Identifies all farms within radius_km from (center_lat, center_lng)
    and computes herd animal count, vaccinated count, and unvaccinated count.
    """
    # 1. Discover all farmers with geographic location from Case or User records
    farmer_query = (
        select(User)
        .options(
            selectinload(User.animals).selectinload(Animal.vaccinations),
            selectinload(User.cases),
        )
        .where(User.role == "FARMER")
    )
    res = await db.execute(farmer_query)
    farmers = res.scalars().all()

    # Also check OutbreakCase locations to ensure mock/seed farms are identified
    oc_query = select(OutbreakCase)
    oc_res = await db.execute(oc_query)
    outbreak_cases = oc_res.scalars().all()
    oc_location_map: Dict[int, OutbreakCase] = {oc.case_id: oc for oc in outbreak_cases}

    farms_in_zone: List[Dict[str, Any]] = []

    for f in farmers:
        # Determine farm coordinates from latest case or outbreak record
        f_lat = None
        f_lng = None
        village = "Ramanagara Village"
        taluk = "Kanakapura"
        district = "Ramanagara"

        for c in f.cases:
            if c.latitude and c.longitude:
                f_lat = c.latitude
                f_lng = c.longitude
                if c.id in oc_location_map:
                    oc = oc_location_map[c.id]
                    village = oc.village or village
                    taluk = oc.taluk or taluk
                    district = oc.district or district
                break

        # Fallback if farmer has no explicit case coordinates
        if f_lat is None or f_lng is None:
            continue

        dist = haversine(center_lat, center_lng, f_lat, f_lng)
        if dist <= radius_km:
            # Count animals and vaccination status
            animals = f.animals or []
            total_animals = len(animals)
            vaccinated_count = sum(1 for a in animals if a.vaccinations and len(a.vaccinations) > 0)
            
            # If no animals are explicitly registered in mock DB, assign realistic default for demo
            if total_animals == 0:
                total_animals = 4
                vaccinated_count = 1

            unvaccinated_count = max(0, total_animals - vaccinated_count)

            farms_in_zone.append({
                "farm_id": f"FARM-{f.id:03d}",
                "owner_name": f.name,
                "village": village,
                "taluk": taluk,
                "district": district,
                "latitude": float(f_lat),
                "longitude": float(f_lng),
                "distance_km": round(dist, 2),
                "animal_count": total_animals,
                "vaccinated_count": vaccinated_count,
                "unvaccinated_count": unvaccinated_count,
            })

    # Sort farms ascending by distance from outbreak center
    farms_in_zone.sort(key=lambda x: x["distance_km"])
    return farms_in_zone


async def create_containment_plan(
    db: AsyncSession,
    data: ContainmentPlanCreate,
) -> ContainmentPlanResponse:
    """
    Creates a new DRAFT Containment & Ring Vaccination Plan for an existing Outbreak.
    """
    # 1. Verify outbreak exists
    outbreak_res = await db.execute(select(Outbreak).where(Outbreak.id == data.outbreak_id))
    outbreak = outbreak_res.scalar_one_or_none()
    if not outbreak:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{data.outbreak_id}' not found",
        )

    center_lat = outbreak.center_latitude or 12.6502
    center_lng = outbreak.center_longitude or 77.2012

    # 2. Identify farms and animals inside containment radius
    farms = await _calculate_zone_farms(db, center_lat, center_lng, data.radius_km)

    total_farms = len(farms)
    total_animals = sum(f["animal_count"] for f in farms)
    total_vaccinated = sum(f["vaccinated_count"] for f in farms)
    total_unvaccinated = sum(f["unvaccinated_count"] for f in farms)
    vaccines_needed = total_unvaccinated * VACCINE_DOSES_PER_ANIMAL

    vet_teams = math.ceil(total_animals / ANIMALS_PER_VETERINARY_TEAM) if total_animals > 0 else 0
    mobile_units = math.ceil(total_animals / ANIMALS_PER_MOBILE_UNIT) if total_animals > 0 else 0

    # 3. Generate Unique Containment Plan ID
    count_res = await db.execute(select(func.count(ContainmentPlan.id)))
    plan_count = count_res.scalar() or 0
    plan_id = f"CONT-{plan_count + 1:03d}"

    # 4. Create and persist ContainmentPlan
    plan = ContainmentPlan(
        id=plan_id,
        outbreak_id=outbreak.id,
        radius_km=data.radius_km,
        farms_inside=total_farms,
        animals_inside=total_animals,
        vaccinated_animals=total_vaccinated,
        unvaccinated_animals=total_unvaccinated,
        vaccines_required=vaccines_needed,
        veterinary_teams_required=vet_teams,
        mobile_units_required=mobile_units,
        status="DRAFT",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc),
    )
    db.add(plan)
    await db.flush()

    # 5. Persist containment farm links
    for f in farms:
        cf = ContainmentFarm(
            containment_id=plan.id,
            farm_id=f["farm_id"],
            owner_name=f["owner_name"],
            village=f["village"],
            taluk=f["taluk"],
            district=f["district"],
            latitude=f["latitude"],
            longitude=f["longitude"],
            distance_from_outbreak_km=f["distance_km"],
            animal_count=f["animal_count"],
            vaccinated_count=f["vaccinated_count"],
            unvaccinated_count=f["unvaccinated_count"],
        )
        db.add(cf)

    await db.commit()
    await db.refresh(plan)

    return ContainmentPlanResponse(
        containment_id=plan.id,
        outbreak_id=plan.outbreak_id,
        radius_km=plan.radius_km,
        summary=ContainmentSummary(
            farms_inside=plan.farms_inside,
            animals_inside=plan.animals_inside,
            vaccinated_animals=plan.vaccinated_animals,
            unvaccinated_animals=plan.unvaccinated_animals,
            vaccines_required=plan.vaccines_required,
        ),
        resources=ContainmentResources(
            veterinary_teams_required=plan.veterinary_teams_required,
            mobile_units_required=plan.mobile_units_required,
        ),
        status=plan.status,
        created_at=plan.created_at,
        approved_at=plan.approved_at,
    )


async def list_containment_plans(
    db: AsyncSession,
    outbreak_id: Optional[str] = None,
    status_filter: Optional[str] = None,
    district_filter: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
) -> ContainmentPlanListResponse:
    """
    Returns a paginated list of containment plans with optional filtering.
    """
    query = select(ContainmentPlan).options(selectinload(ContainmentPlan.farms))

    if outbreak_id:
        query = query.where(ContainmentPlan.outbreak_id == outbreak_id.strip())
    if status_filter:
        query = query.where(ContainmentPlan.status == status_filter.strip().upper())
    if district_filter:
        query = query.where(
            ContainmentPlan.farms.any(ContainmentFarm.district.ilike(f"%{district_filter.strip()}%"))
        )

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_res = await db.execute(count_query)
    total = total_res.scalar() or 0

    total_pages = math.ceil(total / page_size) if total > 0 else 1
    offset = (page - 1) * page_size
    query = query.order_by(ContainmentPlan.created_at.desc()).offset(offset).limit(page_size)

    res = await db.execute(query)
    plans = res.scalars().all()

    items = [
        ContainmentPlanResponse(
            containment_id=p.id,
            outbreak_id=p.outbreak_id,
            radius_km=p.radius_km,
            summary=ContainmentSummary(
                farms_inside=p.farms_inside,
                animals_inside=p.animals_inside,
                vaccinated_animals=p.vaccinated_animals,
                unvaccinated_animals=p.unvaccinated_animals,
                vaccines_required=p.vaccines_required,
            ),
            resources=ContainmentResources(
                veterinary_teams_required=p.veterinary_teams_required,
                mobile_units_required=p.mobile_units_required,
            ),
            status=p.status,
            created_at=p.created_at,
            approved_at=p.approved_at,
        )
        for p in plans
    ]

    return ContainmentPlanListResponse(
        items=items,
        page=page,
        page_size=page_size,
        total=total,
        total_pages=total_pages,
    )


async def get_containment_plan_detail(
    db: AsyncSession,
    containment_id: str,
) -> ContainmentPlanDetailResponse:
    """
    Returns full details for a specific containment plan, including affected farms.
    """
    query = (
        select(ContainmentPlan)
        .options(selectinload(ContainmentPlan.farms), selectinload(ContainmentPlan.outbreak))
        .where(ContainmentPlan.id == containment_id.strip())
    )
    res = await db.execute(query)
    plan = res.scalar_one_or_none()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{containment_id}' not found",
        )

    outbreak_obj = plan.outbreak
    center = None
    if outbreak_obj and outbreak_obj.center_latitude and outbreak_obj.center_longitude:
        center = ContainmentCenter(
            latitude=outbreak_obj.center_latitude,
            longitude=outbreak_obj.center_longitude,
        )

    farm_items = [
        ContainmentFarmItem(
            farm_id=f.farm_id,
            owner_name=f.owner_name,
            village=f.village,
            taluk=f.taluk,
            district=f.district,
            latitude=f.latitude,
            longitude=f.longitude,
            distance_from_outbreak_km=f.distance_from_outbreak_km,
            animal_count=f.animal_count,
            vaccinated_count=f.vaccinated_count,
            unvaccinated_count=f.unvaccinated_count,
        )
        for f in plan.farms
    ]

    return ContainmentPlanDetailResponse(
        containment_id=plan.id,
        outbreak_id=plan.outbreak_id,
        disease=outbreak_obj.disease if outbreak_obj else None,
        outbreak_risk=outbreak_obj.risk if outbreak_obj else None,
        radius_km=plan.radius_km,
        center=center,
        summary=ContainmentSummary(
            farms_inside=plan.farms_inside,
            animals_inside=plan.animals_inside,
            vaccinated_animals=plan.vaccinated_animals,
            unvaccinated_animals=plan.unvaccinated_animals,
            vaccines_required=plan.vaccines_required,
        ),
        resources=ContainmentResources(
            veterinary_teams_required=plan.veterinary_teams_required,
            mobile_units_required=plan.mobile_units_required,
        ),
        status=plan.status,
        created_at=plan.created_at,
        approved_at=plan.approved_at,
        farms=farm_items,
    )


async def get_containment_map(
    db: AsyncSession,
    containment_id: str,
) -> ContainmentMapResponse:
    """
    Returns geographical center, radius, and farm coordinates for map rendering.
    """
    query = (
        select(ContainmentPlan)
        .options(selectinload(ContainmentPlan.farms), selectinload(ContainmentPlan.outbreak))
        .where(ContainmentPlan.id == containment_id.strip())
    )
    res = await db.execute(query)
    plan = res.scalar_one_or_none()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{containment_id}' not found",
        )

    outbreak_obj = plan.outbreak
    center_lat = outbreak_obj.center_latitude if outbreak_obj and outbreak_obj.center_latitude else 12.6502
    center_lng = outbreak_obj.center_longitude if outbreak_obj and outbreak_obj.center_longitude else 77.2012

    map_farms = [
        ContainmentMapFarmItem(
            farm_id=f.farm_id,
            latitude=f.latitude,
            longitude=f.longitude,
            distance_km=f.distance_from_outbreak_km,
            animal_count=f.animal_count,
        )
        for f in plan.farms
    ]

    return ContainmentMapResponse(
        containment_id=plan.id,
        center=ContainmentCenter(latitude=center_lat, longitude=center_lng),
        radius_km=plan.radius_km,
        farms=map_farms,
    )


async def update_containment_status(
    db: AsyncSession,
    containment_id: str,
    new_status: str,
) -> ContainmentPlanResponse:
    """
    Updates the operational/approval status of a containment plan.
    """
    query = select(ContainmentPlan).where(ContainmentPlan.id == containment_id.strip())
    res = await db.execute(query)
    plan = res.scalar_one_or_none()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{containment_id}' not found",
        )

    status_val = new_status.strip().upper()
    plan.status = status_val
    plan.updated_at = datetime.now(timezone.utc)

    if status_val in ("APPROVED", "ACTIVE") and plan.approved_at is None:
        plan.approved_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(plan)

    return ContainmentPlanResponse(
        containment_id=plan.id,
        outbreak_id=plan.outbreak_id,
        radius_km=plan.radius_km,
        summary=ContainmentSummary(
            farms_inside=plan.farms_inside,
            animals_inside=plan.animals_inside,
            vaccinated_animals=plan.vaccinated_animals,
            unvaccinated_animals=plan.unvaccinated_animals,
            vaccines_required=plan.vaccines_required,
        ),
        resources=ContainmentResources(
            veterinary_teams_required=plan.veterinary_teams_required,
            mobile_units_required=plan.mobile_units_required,
        ),
        status=plan.status,
        created_at=plan.created_at,
        approved_at=plan.approved_at,
    )


async def recalculate_containment_plan(
    db: AsyncSession,
    containment_id: str,
) -> ContainmentPlanResponse:
    """
    Recalculates farms, animals, vaccine requirements, and resource estimates for an existing plan.
    """
    query = (
        select(ContainmentPlan)
        .options(selectinload(ContainmentPlan.outbreak), selectinload(ContainmentPlan.farms))
        .where(ContainmentPlan.id == containment_id.strip())
    )
    res = await db.execute(query)
    plan = res.scalar_one_or_none()

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Containment plan '{containment_id}' not found",
        )

    outbreak_obj = plan.outbreak
    center_lat = outbreak_obj.center_latitude if outbreak_obj and outbreak_obj.center_latitude else 12.6502
    center_lng = outbreak_obj.center_longitude if outbreak_obj and outbreak_obj.center_longitude else 77.2012

    # Recalculate farms within radius
    farms = await _calculate_zone_farms(db, center_lat, center_lng, plan.radius_km)

    total_farms = len(farms)
    total_animals = sum(f["animal_count"] for f in farms)
    total_vaccinated = sum(f["vaccinated_count"] for f in farms)
    total_unvaccinated = sum(f["unvaccinated_count"] for f in farms)
    vaccines_needed = total_unvaccinated * VACCINE_DOSES_PER_ANIMAL

    vet_teams = math.ceil(total_animals / ANIMALS_PER_VETERINARY_TEAM) if total_animals > 0 else 0
    mobile_units = math.ceil(total_animals / ANIMALS_PER_MOBILE_UNIT) if total_animals > 0 else 0

    # Delete existing ContainmentFarm records
    await db.execute(delete(ContainmentFarm).where(ContainmentFarm.containment_id == plan.id))

    # Re-insert updated farms
    for f in farms:
        cf = ContainmentFarm(
            containment_id=plan.id,
            farm_id=f["farm_id"],
            owner_name=f["owner_name"],
            village=f["village"],
            taluk=f["taluk"],
            district=f["district"],
            latitude=f["latitude"],
            longitude=f["longitude"],
            distance_from_outbreak_km=f["distance_km"],
            animal_count=f["animal_count"],
            vaccinated_count=f["vaccinated_count"],
            unvaccinated_count=f["unvaccinated_count"],
        )
        db.add(cf)

    # Update ContainmentPlan metrics
    plan.farms_inside = total_farms
    plan.animals_inside = total_animals
    plan.vaccinated_animals = total_vaccinated
    plan.unvaccinated_animals = total_unvaccinated
    plan.vaccines_required = vaccines_needed
    plan.veterinary_teams_required = vet_teams
    plan.mobile_units_required = mobile_units
    plan.updated_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(plan)

    return ContainmentPlanResponse(
        containment_id=plan.id,
        outbreak_id=plan.outbreak_id,
        radius_km=plan.radius_km,
        summary=ContainmentSummary(
            farms_inside=plan.farms_inside,
            animals_inside=plan.animals_inside,
            vaccinated_animals=plan.vaccinated_animals,
            unvaccinated_animals=plan.unvaccinated_animals,
            vaccines_required=plan.vaccines_required,
        ),
        resources=ContainmentResources(
            veterinary_teams_required=plan.veterinary_teams_required,
            mobile_units_required=plan.mobile_units_required,
        ),
        status=plan.status,
        created_at=plan.created_at,
        approved_at=plan.approved_at,
    )
