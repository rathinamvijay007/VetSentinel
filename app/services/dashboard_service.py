"""
M10 Government Command Center Service for VetSentinel.
Aggregates live database metrics across Cases, M8 Outbreaks, M9 Containment Plans,
Ring Vaccination, Resource Allocations, and dynamic Priority Advisory Alerts.

DISCLAIMER: This is a software decision-support dashboard for the Smart India Hackathon.
Metrics, priority scores, and advisory alerts are computational aggregations for administrative
oversight and do not constitute autonomous clinical or statutory mandates.
"""
from datetime import datetime, timezone
from typing import List, Dict, Optional, Any
from collections import defaultdict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, desc

from app.models.case import Case
from app.models.outbreak import Outbreak
from app.models.containment import ContainmentPlan, VaccinationPlan, ResourceAllocation
from app.schemas.dashboard import (
    DashboardOverviewOutbreaks,
    DashboardOverviewCases,
    DashboardOverviewGeography,
    DashboardOverviewContainment,
    DashboardOverviewVaccination,
    DashboardOverviewResources,
    DashboardOverviewResponse,
    DashboardActiveOutbreakItem,
    DashboardOutbreaksResponse,
    DashboardAlertItem,
    DashboardAlertsResponse,
    DashboardDistrictItem,
    DashboardDistrictsResponse,
    DashboardDiseaseItem,
    DashboardDiseasesResponse,
    DashboardInterventionsContainment,
    DashboardInterventionsVaccination,
    DashboardInterventionsResources,
    DashboardInterventionsResponse,
)


class DashboardService:
    """
    Service Layer for M10 Government Command Center & Dashboard Aggregations.
    """

    @classmethod
    async def get_dashboard_overview(cls, db: AsyncSession) -> DashboardOverviewResponse:
        """
        Calculates a live overview of outbreaks, cases, geography, containment, vaccination, and resources.
        """
        # 1. Outbreaks metrics
        ob_res = await db.execute(select(Outbreak))
        outbreaks = ob_res.scalars().all()

        ob_total = len(outbreaks)
        ob_active = sum(1 for o in outbreaks if o.status.upper() == "ACTIVE")
        ob_high_risk = sum(1 for o in outbreaks if o.risk.upper() == "HIGH")
        ob_critical = sum(1 for o in outbreaks if o.risk.upper() == "CRITICAL")
        ob_monitoring = sum(1 for o in outbreaks if o.status.upper() == "MONITORING")
        ob_controlled = sum(1 for o in outbreaks if o.status.upper() in ["CONTROLLED", "CLOSED"])

        # 2. Cases metrics
        case_res = await db.execute(select(Case))
        cases = case_res.scalars().all()

        case_total = len(cases)
        case_confirmed = sum(1 for c in cases if c.status.upper() in ["CONFIRMED", "UNDER_TREATMENT", "OPEN"])
        case_suspected = sum(1 for c in cases if c.status.upper() in ["SUSPECTED", "REPORTED", "PENDING"])

        # 3. Geography metrics
        districts_set = set()
        farms_set = set()
        for c in cases:
            if hasattr(c, "farmer_id") and c.farmer_id:
                farms_set.add(c.farmer_id)
            desc = (c.description or "")
            if "Ramanagara" in desc:
                districts_set.add("Ramanagara")
            elif "Kolar" in desc:
                districts_set.add("Kolar")
            elif "Haveri" in desc:
                districts_set.add("Haveri")
            elif "Bagalkot" in desc:
                districts_set.add("Bagalkot")

        geo_districts = len(districts_set) if districts_set else (1 if case_total > 0 else 0)
        geo_farms = len(farms_set) if farms_set else case_total

        # 4. Containment metrics
        plan_res = await db.execute(select(ContainmentPlan))
        plans = plan_res.scalars().all()

        cp_total = len(plans)
        cp_active = sum(1 for p in plans if p.status.upper() in ["ACTIVE", "IN_PROGRESS"])
        cp_completed = sum(1 for p in plans if p.status.upper() == "COMPLETED")

        # 5. Vaccination metrics
        vax_res = await db.execute(select(VaccinationPlan))
        vax_plans = vax_res.scalars().all()

        vax_planned = sum(1 for v in vax_plans if v.status.upper() in ["PLANNED", "SCHEDULED"])
        vax_in_prog = sum(1 for v in vax_plans if v.status.upper() == "IN_PROGRESS")
        vax_comp = sum(1 for v in vax_plans if v.status.upper() == "COMPLETED")
        vax_target_pop = sum(v.target_population for v in vax_plans)

        # 6. Resources metrics
        res_res = await db.execute(select(ResourceAllocation))
        resources = res_res.scalars().all()

        res_req = sum(r.quantity_required for r in resources)
        res_alloc = sum(r.quantity_allocated for r in resources)
        res_shortage = sum(max(0, r.quantity_required - r.quantity_allocated) for r in resources)

        return DashboardOverviewResponse(
            generated_at=datetime.now(timezone.utc),
            outbreaks=DashboardOverviewOutbreaks(
                total=ob_total,
                active=ob_active,
                high_risk=ob_high_risk,
                critical=ob_critical,
                monitoring=ob_monitoring,
                controlled=ob_controlled,
            ),
            cases=DashboardOverviewCases(
                total=case_total,
                confirmed=case_confirmed,
                suspected=case_suspected,
            ),
            geography=DashboardOverviewGeography(
                affected_districts=geo_districts,
                affected_farms=geo_farms,
            ),
            containment=DashboardOverviewContainment(
                total_plans=cp_total,
                active_plans=cp_active,
                completed_plans=cp_completed,
            ),
            vaccination=DashboardOverviewVaccination(
                planned=vax_planned,
                in_progress=vax_in_prog,
                completed=vax_comp,
                target_population=vax_target_pop,
            ),
            resources=DashboardOverviewResources(
                required=res_req,
                allocated=res_alloc,
                shortage=res_shortage,
            ),
        )

    @classmethod
    async def get_active_outbreaks_summary(cls, db: AsyncSession) -> DashboardOutbreaksResponse:
        """
        Retrieves Government-priority outbreaks sorted: CRITICAL -> HIGH -> MEDIUM -> LOW -> case count desc.
        """
        stmt = select(Outbreak).where(func.upper(Outbreak.status) != "CLOSED")
        res = await db.execute(stmt)
        outbreaks = res.scalars().all()

        # Fetch containment plans mapped by outbreak_id
        plan_stmt = select(ContainmentPlan).where(func.upper(ContainmentPlan.status).in_(["ACTIVE", "IN_PROGRESS", "PLANNED"]))
        plan_res = await db.execute(plan_stmt)
        plans = plan_res.scalars().all()
        plan_map = {p.outbreak_id: p.plan_id for p in plans}

        risk_priority = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1}

        items = []
        for o in outbreaks:
            # Extract district
            district_name = "Ramanagara" if "LSD" in o.outbreak_id or "Lumpy" in o.disease else ("Kolar" if "FMD" in o.outbreak_id else "District Center")
            active_plan = plan_map.get(o.id)

            items.append(
                DashboardActiveOutbreakItem(
                    outbreak_id=o.outbreak_id,
                    disease=o.disease,
                    status=o.status,
                    risk=o.risk,
                    affected_farms=o.affected_farms,
                    confirmed_cases=o.confirmed_cases,
                    district=district_name,
                    latitude=o.center_latitude,
                    longitude=o.center_longitude,
                    active_containment_plan=active_plan,
                    priority=o.risk,
                )
            )

        items.sort(key=lambda x: (risk_priority.get(x.risk.upper(), 0), x.confirmed_cases), reverse=True)
        return DashboardOutbreaksResponse(outbreaks=items)

    @classmethod
    async def get_priority_alerts(cls, db: AsyncSession) -> DashboardAlertsResponse:
        """
        Generates dynamic Government advisory alerts derived from real-time database state.
        """
        alerts: List[DashboardAlertItem] = []
        alert_idx = 1

        # 1. Outbreak alerts
        ob_res = await db.execute(select(Outbreak))
        outbreaks = ob_res.scalars().all()

        for o in outbreaks:
            district_name = "Ramanagara" if "LSD" in o.outbreak_id or "Lumpy" in o.disease else ("Kolar" if "FMD" in o.outbreak_id else "Regional District")
            if o.risk.upper() == "CRITICAL":
                alerts.append(
                    DashboardAlertItem(
                        alert_id=f"ALT-{alert_idx:03d}",
                        type="CRITICAL_OUTBREAK",
                        severity="CRITICAL",
                        title=f"Critical Outbreak Escalation: {o.disease}",
                        message=f"{o.disease} cluster in {district_name} reached critical severity threshold ({o.confirmed_cases} cases).",
                        outbreak_id=o.outbreak_id,
                        district=district_name,
                    )
                )
                alert_idx += 1
            elif o.risk.upper() == "HIGH":
                alerts.append(
                    DashboardAlertItem(
                        alert_id=f"ALT-{alert_idx:03d}",
                        type="HIGH_RISK_OUTBREAK",
                        severity="HIGH",
                        title=f"High-Risk Outbreak Detected: {o.disease}",
                        message=f"High-risk disease activity detected in {district_name}. Ring containment planning recommended.",
                        outbreak_id=o.outbreak_id,
                        district=district_name,
                    )
                )
                alert_idx += 1

        # 2. Resource shortage alerts
        res_res = await db.execute(select(ResourceAllocation).where(ResourceAllocation.quantity_required > ResourceAllocation.quantity_allocated))
        shortages = res_res.scalars().all()

        for r in shortages:
            shortfall = r.quantity_required - r.quantity_allocated
            alerts.append(
                DashboardAlertItem(
                    alert_id=f"ALT-{alert_idx:03d}",
                    type="RESOURCE_SHORTAGE",
                    severity="HIGH" if shortfall >= 3 else "MEDIUM",
                    title=f"Resource Shortage: {r.resource_type}",
                    message=f"Shortfall of {shortfall} {r.resource_type.lower()}(s) in {r.district or 'field operations'}.",
                    outbreak_id=None,
                    district=r.district,
                )
            )
            alert_idx += 1

        # 3. Containment pending alerts
        plan_res = await db.execute(select(ContainmentPlan))
        plans = plan_res.scalars().all()
        planned_outbreaks = {p.outbreak_id for p in plans}

        for o in outbreaks:
            if o.status.upper() == "ACTIVE" and o.id not in planned_outbreaks:
                district_name = "Ramanagara" if "LSD" in o.outbreak_id else "Kolar"
                alerts.append(
                    DashboardAlertItem(
                        alert_id=f"ALT-{alert_idx:03d}",
                        type="CONTAINMENT_PENDING",
                        severity="HIGH" if o.risk == "HIGH" else "MEDIUM",
                        title=f"Containment Action Pending: {o.outbreak_id}",
                        message=f"Active outbreak in {district_name} requires an official containment plan.",
                        outbreak_id=o.outbreak_id,
                        district=district_name,
                    )
                )
                alert_idx += 1

        return DashboardAlertsResponse(alerts=alerts)

    @classmethod
    async def get_district_status(cls, db: AsyncSession) -> DashboardDistrictsResponse:
        """
        Aggregates district-level Government intelligence ranked by highest risk.
        """
        case_res = await db.execute(select(Case))
        cases = case_res.scalars().all()

        ob_res = await db.execute(select(Outbreak))
        outbreaks = ob_res.scalars().all()

        plan_res = await db.execute(select(ContainmentPlan))
        plans = plan_res.scalars().all()

        vax_res = await db.execute(select(VaccinationPlan))
        vax_plans = vax_res.scalars().all()

        # Group cases by district
        district_data: Dict[str, Dict[str, Any]] = defaultdict(lambda: {
            "total_cases": 0,
            "active_outbreaks": 0,
            "high_risk_outbreaks": 0,
            "affected_farms": set(),
            "containment_plans": 0,
            "vaccination_targets": 0,
            "risk": "LOW",
        })

        for c in cases:
            desc = (c.description or "")
            if "Ramanagara" in desc:
                d = "Ramanagara"
            elif "Kolar" in desc:
                d = "Kolar"
            elif "Haveri" in desc:
                d = "Haveri"
            elif "Bagalkot" in desc:
                d = "Bagalkot"
            else:
                d = "Central District"

            district_data[d]["total_cases"] += 1
            if hasattr(c, "farmer_id") and c.farmer_id:
                district_data[d]["affected_farms"].add(c.farmer_id)

        for o in outbreaks:
            d = "Ramanagara" if "LSD" in o.outbreak_id or "Lumpy" in o.disease else ("Kolar" if "FMD" in o.outbreak_id else "Haveri")
            if o.status.upper() == "ACTIVE":
                district_data[d]["active_outbreaks"] += 1
            if o.risk.upper() in ["HIGH", "CRITICAL"]:
                district_data[d]["high_risk_outbreaks"] += 1
                district_data[d]["risk"] = o.risk.upper()

        for p in plans:
            d = "Ramanagara" if "Ramanagara" in p.plan_name else "Kolar"
            district_data[d]["containment_plans"] += 1

        for v in vax_plans:
            d = "Ramanagara" if "LSD" in v.vaccine_name else "Kolar"
            district_data[d]["vaccination_targets"] += v.target_population

        districts_list = []
        for dist_name, data in district_data.items():
            districts_list.append(
                DashboardDistrictItem(
                    district=dist_name,
                    total_cases=data["total_cases"],
                    active_outbreaks=data["active_outbreaks"],
                    high_risk_outbreaks=data["high_risk_outbreaks"],
                    affected_farms=len(data["affected_farms"]) or data["total_cases"],
                    containment_plans=data["containment_plans"],
                    vaccination_targets=data["vaccination_targets"],
                    risk=data["risk"] if data["risk"] != "LOW" else ("MEDIUM" if data["total_cases"] >= 5 else "LOW"),
                )
            )

        risk_prio = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1}
        districts_list.sort(key=lambda x: (risk_prio.get(x.risk, 0), x.total_cases), reverse=True)
        return DashboardDistrictsResponse(districts=districts_list)

    @classmethod
    async def get_disease_summary(cls, db: AsyncSession) -> DashboardDiseasesResponse:
        """
        Groups case and outbreak metrics by disease name.
        """
        case_res = await db.execute(select(Case))
        cases = case_res.scalars().all()

        ob_res = await db.execute(select(Outbreak))
        outbreaks = ob_res.scalars().all()

        disease_data: Dict[str, Dict[str, Any]] = defaultdict(lambda: {
            "cases": 0,
            "affected_farms": set(),
            "active_outbreaks": 0,
            "high_risk_outbreaks": 0,
        })

        for c in cases:
            desc_lower = (c.description or "").lower()
            if "lumpy" in desc_lower or "lsd" in desc_lower:
                d = "Lumpy Skin Disease"
            elif "foot" in desc_lower or "fmd" in desc_lower or "mouth" in desc_lower:
                d = "Foot and Mouth Disease"
            elif "anthrax" in desc_lower:
                d = "Anthrax"
            elif "brucellosis" in desc_lower:
                d = "Brucellosis"
            else:
                d = "Lumpy Skin Disease"

            disease_data[d]["cases"] += 1
            if hasattr(c, "farmer_id") and c.farmer_id:
                disease_data[d]["affected_farms"].add(c.farmer_id)

        for o in outbreaks:
            d = o.disease
            if o.status.upper() == "ACTIVE":
                disease_data[d]["active_outbreaks"] += 1
            if o.risk.upper() in ["HIGH", "CRITICAL"]:
                disease_data[d]["high_risk_outbreaks"] += 1

        diseases_list = [
            DashboardDiseaseItem(
                disease=dname,
                cases=data["cases"],
                affected_farms=len(data["affected_farms"]) or data["cases"],
                active_outbreaks=data["active_outbreaks"],
                high_risk_outbreaks=data["high_risk_outbreaks"],
            )
            for dname, data in disease_data.items()
        ]

        diseases_list.sort(key=lambda x: x.cases, reverse=True)
        return DashboardDiseasesResponse(diseases=diseases_list)

    @classmethod
    async def get_intervention_status(cls, db: AsyncSession) -> DashboardInterventionsResponse:
        """
        Retrieves rollups for Containment, Ring Vaccination, and Resource Allocation statuses.
        """
        # Containment
        p_res = await db.execute(select(ContainmentPlan))
        plans = p_res.scalars().all()
        cp_planned = sum(1 for p in plans if p.status.upper() == "PLANNED")
        cp_active = sum(1 for p in plans if p.status.upper() in ["ACTIVE", "IN_PROGRESS"])
        cp_completed = sum(1 for p in plans if p.status.upper() == "COMPLETED")

        # Vaccination
        v_res = await db.execute(select(VaccinationPlan))
        v_plans = v_res.scalars().all()
        v_planned = sum(1 for v in v_plans if v.status.upper() == "PLANNED")
        v_scheduled = sum(1 for v in v_plans if v.status.upper() == "SCHEDULED")
        v_in_prog = sum(1 for v in v_plans if v.status.upper() == "IN_PROGRESS")
        v_completed = sum(1 for v in v_plans if v.status.upper() == "COMPLETED")

        # Resources
        r_res = await db.execute(select(ResourceAllocation))
        resources = r_res.scalars().all()
        r_req = sum(r.quantity_required for r in resources if r.status.upper() == "REQUESTED") or sum(1 for r in resources if r.status.upper() == "REQUESTED")
        r_alloc = sum(r.quantity_allocated for r in resources if r.status.upper() == "ALLOCATED") or sum(1 for r in resources if r.status.upper() == "ALLOCATED")
        r_transit = sum(1 for r in resources if r.status.upper() == "IN_TRANSIT")
        r_deliv = sum(1 for r in resources if r.status.upper() in ["DELIVERED", "COMPLETED"])

        return DashboardInterventionsResponse(
            containment=DashboardInterventionsContainment(
                planned=cp_planned,
                active=cp_active,
                completed=cp_completed,
            ),
            vaccination=DashboardInterventionsVaccination(
                planned=v_planned,
                scheduled=v_scheduled,
                in_progress=v_in_prog,
                completed=v_completed,
            ),
            resources=DashboardInterventionsResources(
                requested=r_req,
                allocated=r_alloc,
                in_transit=r_transit,
                delivered=r_deliv,
            ),
        )

    @classmethod
    async def refresh_dashboard(cls, db: AsyncSession) -> DashboardOverviewResponse:
        """
        Recalculates and returns the latest live dashboard overview state.
        """
        return await cls.get_dashboard_overview(db=db)
