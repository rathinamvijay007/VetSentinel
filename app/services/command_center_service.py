"""
M10 Government Command Center Service Layer
-------------------------------------------
Consolidates real-time livestock disease surveillance data, outbreak metrics,
containment ring operations, district-level telemetry, daily trend analytics,
and high-priority operational alerts into unified backend APIs.
"""

from datetime import datetime, timezone, timedelta, date
from typing import List, Optional, Dict, Any
from collections import defaultdict
import math

from sqlalchemy import select, func, distinct, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.outbreak import Outbreak, OutbreakCase
from app.models.containment import ContainmentPlan, ContainmentFarm
from app.models.case import Case
from app.schemas.command_center import (
    CommandCenterOverviewResponse,
    DiseaseOutbreakSummary,
    RiskOutbreakSummary,
    StatusOutbreakSummary,
    DistrictOutbreakSummary,
    OutbreakSummaryResponse,
    RecentOutbreakItem,
    RecentOutbreaksResponse,
    CommandAlertItem,
    InterventionTypeItem,
    InterventionSummaryResponse,
    DistrictCommandItem,
    DistrictCommandResponse,
    DailyTrendItem,
    CommandTrendsResponse,
    CommandMapPoint,
    CommandCenterMapResponse,
)


async def get_command_center_overview(
    db: AsyncSession,
    district: Optional[str] = None,
    disease: Optional[str] = None,
) -> CommandCenterOverviewResponse:
    """
    Consolidated executive summary of outbreak, case, and intervention telemetry.
    """
    # 1. Base outbreak query with optional filters
    ob_query = select(Outbreak).options(selectinload(Outbreak.outbreak_cases))
    if disease:
        ob_query = ob_query.where(Outbreak.disease.ilike(f"%{disease.strip()}%"))
    if district:
        ob_query = ob_query.where(
            Outbreak.outbreak_cases.any(OutbreakCase.district.ilike(f"%{district.strip()}%"))
        )

    ob_res = await db.execute(ob_query)
    outbreaks = ob_res.scalars().all()

    total_outbreaks = len(outbreaks)
    active_outbreaks = sum(1 for o in outbreaks if o.status in ("ACTIVE", "MONITORING"))
    high_risk_outbreaks = sum(1 for o in outbreaks if o.risk == "HIGH")
    critical_risk_outbreaks = sum(1 for o in outbreaks if o.risk == "CRITICAL")
    affected_farms = sum(o.affected_farms for o in outbreaks)
    affected_animals = sum(o.affected_animals for o in outbreaks)

    # 2. Case counts
    case_query = select(Case)
    c_res = await db.execute(case_query)
    cases = c_res.scalars().all()

    total_cases = len(cases)
    confirmed_cases = sum(1 for c in cases if c.status == "CONFIRMED")
    suspected_cases = total_cases - confirmed_cases

    # 3. Containment / Intervention counts
    plan_query = select(ContainmentPlan)
    p_res = await db.execute(plan_query)
    plans = p_res.scalars().all()

    active_interventions = sum(1 for p in plans if p.status in ("ACTIVE", "APPROVED", "PENDING_APPROVAL", "DRAFT"))
    completed_interventions = sum(1 for p in plans if p.status == "COMPLETED")

    return CommandCenterOverviewResponse(
        total_outbreaks=total_outbreaks,
        active_outbreaks=active_outbreaks,
        high_risk_outbreaks=high_risk_outbreaks,
        critical_risk_outbreaks=critical_risk_outbreaks,
        total_cases=total_cases,
        confirmed_cases=confirmed_cases,
        suspected_cases=suspected_cases,
        affected_farms=affected_farms,
        affected_animals=affected_animals,
        active_interventions=active_interventions,
        completed_interventions=completed_interventions,
        last_updated=datetime.now(timezone.utc),
    )


async def get_outbreak_summary(db: AsyncSession) -> OutbreakSummaryResponse:
    """
    Outbreak statistics grouped by disease, risk level, status, and district.
    """
    ob_query = select(Outbreak).options(selectinload(Outbreak.outbreak_cases))
    res = await db.execute(ob_query)
    outbreaks = res.scalars().all()

    by_disease_map: Dict[str, Dict[str, int]] = defaultdict(lambda: {"outbreaks": 0, "cases": 0})
    by_risk_map: Dict[str, int] = defaultdict(int)
    by_status_map: Dict[str, int] = defaultdict(int)
    by_district_map: Dict[str, Dict[str, int]] = defaultdict(lambda: {"outbreaks": 0, "cases": 0})

    for o in outbreaks:
        d_name = o.disease or "Unknown Disease"
        by_disease_map[d_name]["outbreaks"] += 1
        by_disease_map[d_name]["cases"] += (o.confirmed_cases + o.suspected_cases)

        by_risk_map[o.risk or "MEDIUM"] += 1
        by_status_map[o.status or "ACTIVE"] += 1

        districts_seen = set()
        for oc in o.outbreak_cases:
            dist = oc.district or "Ramanagara"
            districts_seen.add(dist)
            by_district_map[dist]["cases"] += 1

        for dist in (districts_seen if districts_seen else ["Ramanagara"]):
            by_district_map[dist]["outbreaks"] += 1

    by_disease = [
        DiseaseOutbreakSummary(disease=k, outbreak_count=v["outbreaks"], case_count=v["cases"])
        for k, v in sorted(by_disease_map.items(), key=lambda x: x[1]["outbreaks"], reverse=True)
    ]
    by_risk = [
        RiskOutbreakSummary(risk=k, count=v)
        for k, v in sorted(by_risk_map.items(), key=lambda x: x[1], reverse=True)
    ]
    by_status = [
        StatusOutbreakSummary(status=k, count=v)
        for k, v in sorted(by_status_map.items(), key=lambda x: x[1], reverse=True)
    ]
    by_district = [
        DistrictOutbreakSummary(district=k, outbreak_count=v["outbreaks"], case_count=v["cases"])
        for k, v in sorted(by_district_map.items(), key=lambda x: x[1]["outbreaks"], reverse=True)
    ]

    return OutbreakSummaryResponse(
        by_disease=by_disease,
        by_risk=by_risk,
        by_status=by_status,
        by_district=by_district,
    )


async def get_recent_outbreaks(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 10,
    district: Optional[str] = None,
    disease: Optional[str] = None,
    status_filter: Optional[str] = None,
    risk_filter: Optional[str] = None,
) -> RecentOutbreaksResponse:
    """
    Paginated list of latest outbreaks ordered by creation date descending.
    """
    query = select(Outbreak).options(selectinload(Outbreak.outbreak_cases))

    if disease:
        query = query.where(Outbreak.disease.ilike(f"%{disease.strip()}%"))
    if status_filter:
        query = query.where(Outbreak.status == status_filter.strip().upper())
    if risk_filter:
        query = query.where(Outbreak.risk == risk_filter.strip().upper())
    if district:
        query = query.where(
            Outbreak.outbreak_cases.any(OutbreakCase.district.ilike(f"%{district.strip()}%"))
        )

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_res = await db.execute(count_query)
    total = total_res.scalar() or 0

    total_pages = math.ceil(total / page_size) if total > 0 else 1
    offset = (page - 1) * page_size
    query = query.order_by(Outbreak.created_at.desc()).offset(offset).limit(page_size)

    res = await db.execute(query)
    outbreaks = res.scalars().all()

    items: List[RecentOutbreakItem] = []
    for o in outbreaks:
        primary_district = "Ramanagara"
        if o.outbreak_cases and len(o.outbreak_cases) > 0 and o.outbreak_cases[0].district:
            primary_district = o.outbreak_cases[0].district

        items.append(
            RecentOutbreakItem(
                outbreak_id=str(o.id),
                disease=o.disease,
                status=o.status,
                risk=o.risk,
                district=primary_district,
                affected_farms=o.affected_farms,
                affected_animals=o.affected_animals,
                confirmed_cases=o.confirmed_cases,
                first_detected_at=o.first_detected_at,
                created_at=o.created_at,
            )
        )

    return RecentOutbreaksResponse(
        items=items,
        page=page,
        page_size=page_size,
        total=total,
        total_pages=total_pages,
    )


async def get_command_alerts(
    db: AsyncSession,
    risk: Optional[str] = None,
    district: Optional[str] = None,
) -> List[CommandAlertItem]:
    """
    Deterministically generates operational Command Center alerts from active high-risk outbreaks
    and pending ring containment interventions.
    """
    alerts: List[CommandAlertItem] = []
    idx = 1

    # 1. High & Critical Outbreak Alerts
    ob_query = (
        select(Outbreak)
        .options(selectinload(Outbreak.outbreak_cases))
        .where(Outbreak.status.in_(["ACTIVE", "MONITORING"]))
    )
    if risk:
        ob_query = ob_query.where(Outbreak.risk == risk.strip().upper())
    else:
        ob_query = ob_query.where(Outbreak.risk.in_(["HIGH", "CRITICAL"]))

    ob_res = await db.execute(ob_query)
    outbreaks = ob_res.scalars().all()

    for o in outbreaks:
        dist = "Ramanagara"
        if o.outbreak_cases and len(o.outbreak_cases) > 0 and o.outbreak_cases[0].district:
            dist = o.outbreak_cases[0].district

        if district and district.strip().lower() not in dist.lower():
            continue

        alerts.append(
            CommandAlertItem(
                alert_id=f"ALT-{idx:03d}",
                type="OUTBREAK_RISK",
                severity=o.risk,
                title=f"{o.risk} Outbreak Alert: {o.disease} in {dist}",
                message=f"Active {o.disease} outbreak ({o.id}) detected with {o.confirmed_cases} confirmed cases across {o.affected_farms} farms ({o.affected_animals} vulnerable livestock).",
                outbreak_id=str(o.id),
                district=dist,
                created_at=o.created_at,
            )
        )
        idx += 1

    # 2. Containment Plan Operational Alerts
    plan_query = (
        select(ContainmentPlan)
        .options(selectinload(ContainmentPlan.farms), selectinload(ContainmentPlan.outbreak))
        .where(ContainmentPlan.status.in_(["DRAFT", "PENDING_APPROVAL", "APPROVED", "ACTIVE"]))
    )
    p_res = await db.execute(plan_query)
    plans = p_res.scalars().all()

    for p in plans:
        dist = "Ramanagara"
        if p.farms and len(p.farms) > 0 and p.farms[0].district:
            dist = p.farms[0].district

        if district and district.strip().lower() not in dist.lower():
            continue

        if risk and risk.strip().upper() not in ("HIGH", "CRITICAL"):
            continue

        alerts.append(
            CommandAlertItem(
                alert_id=f"ALT-{idx:03d}",
                type="CONTAINMENT_ACTION",
                severity="HIGH" if p.status in ("APPROVED", "ACTIVE") else "MEDIUM",
                title=f"Ring Containment Active: Plan {p.id}",
                message=f"Plan {p.id} for outbreak {p.outbreak_id} ({p.radius_km}km ring) covers {p.farms_inside} farms. Required: {p.vaccines_required} vaccine doses, {p.veterinary_teams_required} vet teams.",
                outbreak_id=p.outbreak_id,
                district=dist,
                created_at=p.created_at,
            )
        )
        idx += 1

    return alerts


async def get_intervention_summary(db: AsyncSession) -> InterventionSummaryResponse:
    """
    Consolidated metrics on active, approved, and completed ring containment interventions.
    """
    query = select(ContainmentPlan)
    res = await db.execute(query)
    plans = res.scalars().all()

    total = len(plans)
    active = sum(1 for p in plans if p.status == "ACTIVE")
    completed = sum(1 for p in plans if p.status == "COMPLETED")
    pending = sum(1 for p in plans if p.status in ("DRAFT", "PENDING_APPROVAL", "APPROVED"))
    cancelled = sum(1 for p in plans if p.status == "CANCELLED")

    by_type = [
        InterventionTypeItem(type="Ring Vaccination & Containment", count=total)
    ]

    return InterventionSummaryResponse(
        total_interventions=total,
        active=active,
        completed=completed,
        pending=pending,
        cancelled=cancelled,
        by_type=by_type,
    )


async def get_district_command_view(db: AsyncSession) -> DistrictCommandResponse:
    """
    Administrative district-level operational status matrix.
    """
    # 1. Outbreaks with linked cases
    ob_query = select(Outbreak).options(selectinload(Outbreak.outbreak_cases))
    ob_res = await db.execute(ob_query)
    outbreaks = ob_res.scalars().all()

    dist_map: Dict[str, Dict[str, Any]] = defaultdict(lambda: {
        "total_outbreaks": 0,
        "active_outbreaks": 0,
        "high_risk_outbreaks": 0,
        "total_cases": 0,
        "confirmed_cases": 0,
        "affected_farms": 0,
        "affected_animals": 0,
        "active_interventions": 0,
    })

    for o in outbreaks:
        primary_district = "Ramanagara"
        if o.outbreak_cases and len(o.outbreak_cases) > 0 and o.outbreak_cases[0].district:
            primary_district = o.outbreak_cases[0].district

        entry = dist_map[primary_district]
        entry["total_outbreaks"] += 1
        if o.status in ("ACTIVE", "MONITORING"):
            entry["active_outbreaks"] += 1
        if o.risk in ("HIGH", "CRITICAL"):
            entry["high_risk_outbreaks"] += 1
        entry["total_cases"] += (o.confirmed_cases + o.suspected_cases)
        entry["confirmed_cases"] += o.confirmed_cases
        entry["affected_farms"] += o.affected_farms
        entry["affected_animals"] += o.affected_animals

    # 2. Containment plans
    plan_query = select(ContainmentPlan).options(selectinload(ContainmentPlan.farms))
    p_res = await db.execute(plan_query)
    plans = p_res.scalars().all()

    for p in plans:
        dist = "Ramanagara"
        if p.farms and len(p.farms) > 0 and p.farms[0].district:
            dist = p.farms[0].district
        if p.status in ("ACTIVE", "APPROVED", "PENDING_APPROVAL", "DRAFT"):
            dist_map[dist]["active_interventions"] += 1

    districts = [
        DistrictCommandItem(
            district=d_name,
            total_outbreaks=data["total_outbreaks"],
            active_outbreaks=data["active_outbreaks"],
            high_risk_outbreaks=data["high_risk_outbreaks"],
            total_cases=data["total_cases"],
            confirmed_cases=data["confirmed_cases"],
            affected_farms=data["affected_farms"],
            affected_animals=data["affected_animals"],
            active_interventions=data["active_interventions"],
        )
        for d_name, data in sorted(dist_map.items(), key=lambda x: x[1]["total_outbreaks"], reverse=True)
    ]

    return DistrictCommandResponse(districts=districts)


async def get_command_trends(db: AsyncSession, days: int = 7) -> CommandTrendsResponse:
    """
    Daily chronological surveillance timeline of reported cases, confirmed cases, and detected outbreaks.
    """
    now = datetime.now(timezone.utc)
    start_date = (now - timedelta(days=days - 1)).date()

    # Query Cases in date window
    case_query = select(Case).where(Case.created_at >= datetime.combine(start_date, datetime.min.time(), tzinfo=timezone.utc))
    c_res = await db.execute(case_query)
    cases = c_res.scalars().all()

    # Query Outbreaks in date window
    ob_query = select(Outbreak).where(Outbreak.created_at >= datetime.combine(start_date, datetime.min.time(), tzinfo=timezone.utc))
    ob_res = await db.execute(ob_query)
    outbreaks = ob_res.scalars().all()

    daily_map: Dict[str, Dict[str, int]] = {}
    for i in range(days):
        day_str = (start_date + timedelta(days=i)).isoformat()
        daily_map[day_str] = {"reported_cases": 0, "confirmed_cases": 0, "outbreaks": 0}

    for c in cases:
        c_date = c.created_at.date().isoformat()
        if c_date in daily_map:
            daily_map[c_date]["reported_cases"] += 1
            if c.status == "CONFIRMED":
                daily_map[c_date]["confirmed_cases"] += 1

    for o in outbreaks:
        o_date = o.created_at.date().isoformat()
        if o_date in daily_map:
            daily_map[o_date]["outbreaks"] += 1

    trend_items = [
        DailyTrendItem(
            date=d_str,
            reported_cases=counts["reported_cases"],
            confirmed_cases=counts["confirmed_cases"],
            outbreaks=counts["outbreaks"],
        )
        for d_str, counts in sorted(daily_map.items())
    ]

    return CommandTrendsResponse(days=days, data=trend_items)


async def get_command_map_points(
    db: AsyncSession,
    district: Optional[str] = None,
    disease: Optional[str] = None,
    risk: Optional[str] = None,
    status_filter: Optional[str] = None,
) -> CommandCenterMapResponse:
    """
    Geographical coordinates and metadata of active outbreaks for dashboard map rendering.
    """
    query = select(Outbreak).options(selectinload(Outbreak.outbreak_cases))

    if disease:
        query = query.where(Outbreak.disease.ilike(f"%{disease.strip()}%"))
    if status_filter:
        query = query.where(Outbreak.status == status_filter.strip().upper())
    if risk:
        query = query.where(Outbreak.risk == risk.strip().upper())
    if district:
        query = query.where(
            Outbreak.outbreak_cases.any(OutbreakCase.district.ilike(f"%{district.strip()}%"))
        )

    res = await db.execute(query)
    outbreaks = res.scalars().all()

    points: List[CommandMapPoint] = []
    for o in outbreaks:
        lat = o.center_latitude or 12.6502
        lng = o.center_longitude or 77.2012
        dist = "Ramanagara"
        if o.outbreak_cases and len(o.outbreak_cases) > 0 and o.outbreak_cases[0].district:
            dist = o.outbreak_cases[0].district

        points.append(
            CommandMapPoint(
                outbreak_id=str(o.id),
                disease=o.disease,
                risk=o.risk,
                status=o.status,
                latitude=float(lat),
                longitude=float(lng),
                affected_animals=o.affected_animals,
                confirmed_cases=o.confirmed_cases,
                district=dist,
            )
        )

    return CommandCenterMapResponse(points=points)
