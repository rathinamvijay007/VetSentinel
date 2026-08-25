import math
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import HTTPException, status
from sqlalchemy import select, func, distinct
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.outbreak import Outbreak, OutbreakCase
from app.models.case import Case
from app.schemas.outbreak import (
    OutbreakResponse,
    OutbreakListResponse,
    OutbreakDetailResponse,
    OutbreakTimelineItem,
    OutbreakMapResponse,
    OutbreakMapCaseItem,
    OutbreakCenter,
    OutbreakStatistics,
    OutbreakCaseItem,
)


def _to_outbreak_response(outbreak: Outbreak) -> OutbreakResponse:
    return OutbreakResponse(
        outbreak_id=str(outbreak.id),
        disease=outbreak.disease,
        status=outbreak.status,
        risk=outbreak.risk,
        first_detected_at=outbreak.first_detected_at,
        last_detected_at=outbreak.last_detected_at,
        center_latitude=outbreak.center_latitude,
        center_longitude=outbreak.center_longitude,
        affected_farms=outbreak.affected_farms,
        affected_animals=outbreak.affected_animals,
        confirmed_cases=outbreak.confirmed_cases,
        suspected_cases=outbreak.suspected_cases,
        created_at=outbreak.created_at,
        updated_at=outbreak.updated_at,
    )


async def get_outbreaks(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 20,
    disease: Optional[str] = None,
    status_filter: Optional[str] = None,
    risk_filter: Optional[str] = None,
    district_filter: Optional[str] = None,
) -> OutbreakListResponse:
    page = max(1, page)
    page_size = min(max(1, page_size), 100)

    # Base query for filtering
    query = select(Outbreak)

    if disease:
        query = query.where(Outbreak.disease.ilike(f"%{disease.strip()}%"))

    if status_filter:
        query = query.where(Outbreak.status == status_filter.strip().upper())

    if risk_filter:
        query = query.where(Outbreak.risk == risk_filter.strip().upper())

    if district_filter:
        district_term = f"%{district_filter.strip()}%"
        query = query.where(
            Outbreak.outbreak_cases.any(
                OutbreakCase.district.ilike(district_term)
            )
        )

    # Calculate total count
    count_query = select(func.count(distinct(Outbreak.id))).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar_one_or_none() or 0

    total_pages = max(1, math.ceil(total / page_size)) if total > 0 else 1

    # Apply pagination and sorting
    offset = (page - 1) * page_size
    paginated_query = (
        query.order_by(Outbreak.created_at.desc())
        .offset(offset)
        .limit(page_size)
    )

    result = await db.execute(paginated_query)
    outbreaks = result.scalars().all()

    items = [_to_outbreak_response(o) for o in outbreaks]

    return OutbreakListResponse(
        items=items,
        page=page,
        page_size=page_size,
        total=total,
        total_pages=total_pages,
    )


async def get_outbreak_by_id(db: AsyncSession, outbreak_id: str) -> OutbreakDetailResponse:
    query = (
        select(Outbreak)
        .options(selectinload(Outbreak.outbreak_cases).selectinload(OutbreakCase.case))
        .where(Outbreak.id == outbreak_id)
    )
    result = await db.execute(query)
    outbreak = result.scalar_one_or_none()

    if not outbreak:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' not found",
        )

    case_items: List[OutbreakCaseItem] = []
    for oc in outbreak.outbreak_cases:
        case_obj = oc.case
        case_items.append(
            OutbreakCaseItem(
                case_id=f"CASE-{oc.case_id}" if isinstance(oc.case_id, int) else str(oc.case_id),
                animal_id=case_obj.animal_id if case_obj else None,
                farm_id=case_obj.farmer_id if case_obj else None,
                disease=oc.disease or (case_obj.description if case_obj else outbreak.disease),
                status=oc.status or (case_obj.status if case_obj else "CONFIRMED"),
                severity=oc.severity or "HIGH",
                species=oc.species or (case_obj.animal.species if case_obj and case_obj.animal else "Cattle"),
                latitude=oc.latitude or (case_obj.latitude if case_obj else None),
                longitude=oc.longitude or (case_obj.longitude if case_obj else None),
                village=oc.village,
                taluk=oc.taluk,
                district=oc.district,
                reported_at=oc.reported_at or (case_obj.created_at if case_obj else oc.created_at),
                verified_at=oc.verified_at,
            )
        )

    return OutbreakDetailResponse(
        outbreak_id=str(outbreak.id),
        disease=outbreak.disease,
        status=outbreak.status,
        risk=outbreak.risk,
        center=OutbreakCenter(
            latitude=outbreak.center_latitude,
            longitude=outbreak.center_longitude,
        ),
        statistics=OutbreakStatistics(
            affected_farms=outbreak.affected_farms,
            affected_animals=outbreak.affected_animals,
            confirmed_cases=outbreak.confirmed_cases,
            suspected_cases=outbreak.suspected_cases,
        ),
        cases=case_items,
    )


async def get_outbreak_timeline(db: AsyncSession, outbreak_id: str) -> List[OutbreakTimelineItem]:
    query = (
        select(Outbreak)
        .options(selectinload(Outbreak.outbreak_cases).selectinload(OutbreakCase.case))
        .where(Outbreak.id == outbreak_id)
    )
    result = await db.execute(query)
    outbreak = result.scalar_one_or_none()

    if not outbreak:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' not found",
        )

    timeline: List[OutbreakTimelineItem] = []
    for oc in outbreak.outbreak_cases:
        case_obj = oc.case
        reported_at = oc.reported_at or (case_obj.created_at if case_obj else oc.created_at)
        timeline.append(
            OutbreakTimelineItem(
                case_id=f"CASE-{oc.case_id}" if isinstance(oc.case_id, int) else str(oc.case_id),
                reported_at=reported_at,
                status=oc.status or (case_obj.status if case_obj else "CONFIRMED"),
                severity=oc.severity or "HIGH",
            )
        )

    # Sort chronologically by reported_at
    timeline.sort(
        key=lambda item: item.reported_at or datetime.min.replace(tzinfo=timezone.utc)
    )

    return timeline


async def get_outbreak_map(db: AsyncSession, outbreak_id: str) -> OutbreakMapResponse:
    query = (
        select(Outbreak)
        .options(selectinload(Outbreak.outbreak_cases).selectinload(OutbreakCase.case))
        .where(Outbreak.id == outbreak_id)
    )
    result = await db.execute(query)
    outbreak = result.scalar_one_or_none()

    if not outbreak:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' not found",
        )

    map_cases: List[OutbreakMapCaseItem] = []
    for oc in outbreak.outbreak_cases:
        case_obj = oc.case
        lat = oc.latitude or (case_obj.latitude if case_obj else None)
        lng = oc.longitude or (case_obj.longitude if case_obj else None)
        map_cases.append(
            OutbreakMapCaseItem(
                case_id=f"CASE-{oc.case_id}" if isinstance(oc.case_id, int) else str(oc.case_id),
                latitude=lat,
                longitude=lng,
                status=oc.status or (case_obj.status if case_obj else "CONFIRMED"),
                severity=oc.severity or "HIGH",
            )
        )

    return OutbreakMapResponse(
        outbreak_id=str(outbreak.id),
        center=OutbreakCenter(
            latitude=outbreak.center_latitude,
            longitude=outbreak.center_longitude,
        ),
        cases=map_cases,
    )


async def update_outbreak_status(db: AsyncSession, outbreak_id: str, new_status: str) -> OutbreakResponse:
    query = select(Outbreak).where(Outbreak.id == outbreak_id)
    result = await db.execute(query)
    outbreak = result.scalar_one_or_none()

    if not outbreak:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' not found",
        )

    outbreak.status = new_status
    outbreak.updated_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(outbreak)

    return _to_outbreak_response(outbreak)


async def update_outbreak_risk(db: AsyncSession, outbreak_id: str, new_risk: str) -> OutbreakResponse:
    query = select(Outbreak).where(Outbreak.id == outbreak_id)
    result = await db.execute(query)
    outbreak = result.scalar_one_or_none()

    if not outbreak:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' not found",
        )

    outbreak.risk = new_risk
    outbreak.updated_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(outbreak)

    return _to_outbreak_response(outbreak)


async def refresh_outbreak_statistics(db: AsyncSession, outbreak_id: str) -> OutbreakResponse:
    query = (
        select(Outbreak)
        .options(selectinload(Outbreak.outbreak_cases).selectinload(OutbreakCase.case))
        .where(Outbreak.id == outbreak_id)
    )
    result = await db.execute(query)
    outbreak = result.scalar_one_or_none()

    if not outbreak:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Outbreak '{outbreak_id}' not found",
        )

    linked_cases = outbreak.outbreak_cases

    if not linked_cases:
        outbreak.affected_farms = 0
        outbreak.affected_animals = 0
        outbreak.confirmed_cases = 0
        outbreak.suspected_cases = 0
        outbreak.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(outbreak)
        return _to_outbreak_response(outbreak)

    farm_ids = set()
    animal_ids = set()
    confirmed_count = 0
    suspected_count = 0
    timestamps: List[datetime] = []
    latitudes: List[float] = []
    longitudes: List[float] = []

    for oc in linked_cases:
        case_obj = oc.case
        if case_obj:
            if case_obj.farmer_id:
                farm_ids.add(case_obj.farmer_id)
            if case_obj.animal_id:
                animal_ids.add(case_obj.animal_id)

        case_status = (oc.status or (case_obj.status if case_obj else "CONFIRMED")).upper()
        if case_status in ("CONFIRMED", "ACTIVE", "CLOSED", "CONTROLLED"):
            confirmed_count += 1
        else:
            suspected_count += 1

        dt = oc.reported_at or (case_obj.created_at if case_obj else oc.created_at)
        if dt:
            timestamps.append(dt)

        lat = oc.latitude or (case_obj.latitude if case_obj else None)
        lng = oc.longitude or (case_obj.longitude if case_obj else None)
        if lat is not None:
            latitudes.append(lat)
        if lng is not None:
            longitudes.append(lng)

    outbreak.affected_farms = max(len(farm_ids), 1 if linked_cases else 0)
    outbreak.affected_animals = max(len(animal_ids), len(linked_cases))
    outbreak.confirmed_cases = confirmed_count
    outbreak.suspected_cases = suspected_count

    if timestamps:
        outbreak.first_detected_at = min(timestamps)
        outbreak.last_detected_at = max(timestamps)

    if latitudes and longitudes:
        outbreak.center_latitude = round(sum(latitudes) / len(latitudes), 6)
        outbreak.center_longitude = round(sum(longitudes) / len(longitudes), 6)

    outbreak.updated_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(outbreak)

    return _to_outbreak_response(outbreak)
