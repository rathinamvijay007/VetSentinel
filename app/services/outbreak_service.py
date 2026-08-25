"""
M8 Outbreak Intelligence & Management Service for VetSentinel.
Implements spatial-temporal clustering (Haversine formula, time window, thresholding),
cluster center calculation, decision-support risk scoring, timeline generation,
map visualization payloads, status/risk lifecycle management, and statistics refresh.

DISCLAIMER: This is a software decision-support prototype for the Smart India Hackathon.
Outbreak risk classifications and heuristic thresholds are for computational simulation
and do not constitute official clinical diagnoses or authoritative epidemiological mandates.
"""
import math
import re
from datetime import datetime, timedelta, timezone
from typing import List, Dict, Optional, Tuple
from collections import defaultdict, deque
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, desc
from sqlalchemy.orm import selectinload

from app.models.case import Case
from app.models.outbreak import Outbreak, OutbreakCase
from app.schemas.outbreak import (
    OutbreakCenter,
    OutbreakStatistics,
    OutbreakTimelineItem,
    OutbreakMapCaseItem,
    OutbreakMapResponse,
    OutbreakResponse,
    OutbreakListResponse,
    GovernmentCaseDetailItem,
    OutbreakDetailResponse,
    OutbreakDetectionResult,
)

# ==============================================================================
# CONFIGURABLE DETECTION CONSTANTS & HEURISTICS
# ==============================================================================
OUTBREAK_TIME_WINDOW_DAYS: int = 7       # Maximum temporal span between linked cases
OUTBREAK_RADIUS_KM: float = 5.0          # Maximum spatial distance between linked cases (in km)
OUTBREAK_MIN_CASES: int = 3              # Minimum case threshold to declare an outbreak

# Heuristic Risk Score Thresholds (Decision-support simulation)
RISK_THRESHOLD_LOW: int = 3              # 3 - 4 cases
RISK_THRESHOLD_MEDIUM: int = 5           # 5 - 9 cases
RISK_THRESHOLD_HIGH: int = 10            # 10 - 19 cases
RISK_THRESHOLD_CRITICAL: int = 20        # 20+ cases


class OutbreakService:
    """
    Outbreak Intelligence & Management Service.
    """

    @staticmethod
    def calculate_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculates Great-Circle distance between two coordinates in kilometers using Haversine formula.
        """
        R = 6371.0  # Earth's mean radius in kilometers
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = (
            math.sin(dlat / 2) ** 2
            + math.cos(math.radians(lat1))
            * math.cos(math.radians(lat2))
            * math.sin(dlon / 2) ** 2
        )
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c

    @staticmethod
    def calculate_outbreak_risk(case_count: int) -> str:
        """
        Calculates decision-support risk severity based on case counts.
        """
        if case_count >= RISK_THRESHOLD_CRITICAL:
            return "CRITICAL"
        elif case_count >= RISK_THRESHOLD_HIGH:
            return "HIGH"
        elif case_count >= RISK_THRESHOLD_MEDIUM:
            return "MEDIUM"
        elif case_count >= RISK_THRESHOLD_LOW:
            return "LOW"
        return "LOW"

    @classmethod
    def _group_cases_into_clusters(
        cls,
        cases: List[Case],
        time_window_days: int = OUTBREAK_TIME_WINDOW_DAYS,
        radius_km: float = OUTBREAK_RADIUS_KM,
        min_cases: int = OUTBREAK_MIN_CASES,
    ) -> List[List[Case]]:
        """
        Groups cases of the same disease into connected spatial-temporal clusters using graph BFS.
        """
        valid_cases = [c for c in cases if c.latitude is not None and c.longitude is not None]
        if len(valid_cases) < min_cases:
            return []

        n = len(valid_cases)
        adj: Dict[int, List[int]] = defaultdict(list)
        time_window = timedelta(days=time_window_days)

        for i in range(n):
            for j in range(i + 1, n):
                c1, c2 = valid_cases[i], valid_cases[j]
                t1 = c1.created_at.replace(tzinfo=None) if c1.created_at.tzinfo else c1.created_at
                t2 = c2.created_at.replace(tzinfo=None) if c2.created_at.tzinfo else c2.created_at
                time_diff = abs(t1 - t2)
                if time_diff <= time_window:
                    dist = cls.calculate_distance_km(
                        c1.latitude, c1.longitude, c2.latitude, c2.longitude
                    )
                    if dist <= radius_km:
                        adj[i].append(j)
                        adj[j].append(i)

        visited = [False] * n
        clusters: List[List[Case]] = []

        for i in range(n):
            if not visited[i]:
                component_indices = []
                queue = deque([i])
                visited[i] = True

                while queue:
                    curr = queue.popleft()
                    component_indices.append(curr)
                    for neighbor in adj[curr]:
                        if not visited[neighbor]:
                            visited[neighbor] = True
                            queue.append(neighbor)

                if len(component_indices) >= min_cases:
                    cluster_cases = [valid_cases[idx] for idx in component_indices]
                    clusters.append(cluster_cases)

        return clusters

    @classmethod
    async def detect_and_persist_outbreaks(
        cls,
        db: AsyncSession,
        time_window_days: int = OUTBREAK_TIME_WINDOW_DAYS,
        radius_km: float = OUTBREAK_RADIUS_KM,
        min_cases: int = OUTBREAK_MIN_CASES,
    ) -> OutbreakDetectionResult:
        """
        Executes the outbreak detection engine on active cases.
        Creates new Outbreak records and updates existing active outbreaks idempotently.
        """
        # Fetch active cases (status not RESOLVED/RECOVERED/CLOSED)
        query = select(Case).where(
            func.upper(Case.status).notin_(["RESOLVED", "RECOVERED", "CLOSED"]),
            Case.latitude.isnot(None),
            Case.longitude.isnot(None)
        ).order_by(Case.created_at.asc())

        res = await db.execute(query)
        active_cases = res.scalars().all()

        # Group by disease (infer from symptoms/description or default to Lumpy Skin Disease)
        disease_cases: Dict[str, List[Case]] = defaultdict(list)
        for case in active_cases:
            # Extract disease name from description or symptoms if present
            desc_lower = (case.description or "").lower()
            if "lumpy" in desc_lower or "lsd" in desc_lower:
                disease_name = "Lumpy Skin Disease"
            elif "foot" in desc_lower or "fmd" in desc_lower or "mouth" in desc_lower:
                disease_name = "Foot and Mouth Disease"
            elif "anthrax" in desc_lower:
                disease_name = "Anthrax"
            elif "brucellosis" in desc_lower:
                disease_name = "Brucellosis"
            else:
                disease_name = "Lumpy Skin Disease"
            disease_cases[disease_name].append(case)

        new_outbreaks_count = 0
        updated_outbreaks_count = 0
        persisted_outbreaks: List[Outbreak] = []

        for disease, cases in disease_cases.items():
            clusters = cls._group_cases_into_clusters(
                cases=cases,
                time_window_days=time_window_days,
                radius_km=radius_km,
                min_cases=min_cases,
            )

            for cluster in clusters:
                center_lat = sum(c.latitude for c in cluster) / len(cluster)
                center_lon = sum(c.longitude for c in cluster) / len(cluster)
                first_detected = min(c.created_at for c in cluster)
                last_detected = max(c.created_at for c in cluster)
                affected_farms = len({c.farmer_id for c in cluster if hasattr(c, "farmer_id") and c.farmer_id is not None}) or len(cluster)
                affected_animals = len({c.animal_id for c in cluster if hasattr(c, "animal_id") and c.animal_id is not None}) or len(cluster)
                confirmed_count = sum(1 for c in cluster if c.status.upper() in ["CONFIRMED", "UNDER_TREATMENT", "OPEN"])
                suspected_count = sum(1 for c in cluster if c.status.upper() in ["SUSPECTED", "REPORTED", "PENDING"])
                risk_level = cls.calculate_outbreak_risk(len(cluster))

                # Check if existing active outbreak matches
                ex_res = await db.execute(
                    select(Outbreak).where(Outbreak.disease == disease, Outbreak.status == "ACTIVE")
                )
                existing_outbreaks = ex_res.scalars().all()

                matched_outbreak: Optional[Outbreak] = None
                for ob in existing_outbreaks:
                    dist_to_center = cls.calculate_distance_km(
                        ob.center_latitude, ob.center_longitude, center_lat, center_lon
                    )
                    if dist_to_center <= (radius_km * 1.5):
                        matched_outbreak = ob
                        break

                if matched_outbreak:
                    matched_outbreak.center_latitude = center_lat
                    matched_outbreak.center_longitude = center_lon
                    matched_outbreak.first_detected_at = first_detected
                    matched_outbreak.last_detected_at = last_detected
                    matched_outbreak.affected_farms = affected_farms
                    matched_outbreak.affected_animals = affected_animals
                    matched_outbreak.confirmed_cases = confirmed_count
                    matched_outbreak.suspected_cases = suspected_count
                    matched_outbreak.risk = risk_level
                    matched_outbreak.updated_at = datetime.now(timezone.utc)

                    link_res = await db.execute(
                        select(OutbreakCase.case_id).where(OutbreakCase.outbreak_id == matched_outbreak.id)
                    )
                    existing_case_links = set(link_res.scalars().all())

                    for c in cluster:
                        if c.id not in existing_case_links:
                            db.add(OutbreakCase(outbreak_id=matched_outbreak.id, case_id=c.id))

                    updated_outbreaks_count += 1
                    persisted_outbreaks.append(matched_outbreak)
                else:
                    abbr_match = re.findall(r"\b[A-Z]", disease)
                    abbr = "".join(abbr_match) if abbr_match else "DIS"
                    if len(abbr) < 2:
                        abbr = disease[:3].upper()

                    count_res = await db.execute(select(func.count(Outbreak.id)))
                    outbreak_count_total = count_res.scalar() or 0
                    code = f"OUTBREAK-2026-{abbr}-{outbreak_count_total + 1:03d}"

                    new_ob = Outbreak(
                        outbreak_id=code,
                        disease=disease,
                        status="ACTIVE",
                        risk=risk_level,
                        first_detected_at=first_detected,
                        last_detected_at=last_detected,
                        center_latitude=center_lat,
                        center_longitude=center_lon,
                        affected_farms=affected_farms,
                        affected_animals=affected_animals,
                        confirmed_cases=confirmed_count,
                        suspected_cases=suspected_count,
                    )
                    db.add(new_ob)
                    await db.flush()

                    for c in cluster:
                        db.add(OutbreakCase(outbreak_id=new_ob.id, case_id=c.id))

                    new_outbreaks_count += 1
                    persisted_outbreaks.append(new_ob)

        await db.commit()

        outbreak_responses = [
            OutbreakResponse.model_validate(ob) for ob in persisted_outbreaks
        ]

        return OutbreakDetectionResult(
            message="Outbreak detection completed successfully.",
            outbreaks_detected=len(persisted_outbreaks),
            new_outbreaks=new_outbreaks_count,
            updated_outbreaks=updated_outbreaks_count,
            outbreaks=outbreak_responses,
        )

    @classmethod
    async def get_outbreaks_paginated(
        cls,
        db: AsyncSession,
        disease: Optional[str] = None,
        status: Optional[str] = None,
        risk: Optional[str] = None,
        district: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> OutbreakListResponse:
        """
        Retrieve paginated list of outbreaks with dynamic SQL-level filtering.
        """
        page = max(1, page)
        page_size = max(1, min(page_size, 100))

        query = select(Outbreak)

        if disease:
            disease_clean = disease.strip()
            if disease_clean.upper() == "LSD":
                query = query.where(Outbreak.disease.ilike("%Lumpy Skin%"))
            elif disease_clean.upper() == "FMD":
                query = query.where(Outbreak.disease.ilike("%Foot and Mouth%"))
            else:
                query = query.where(Outbreak.disease.ilike(f"%{disease_clean}%"))

        if status:
            query = query.where(func.upper(Outbreak.status) == status.strip().upper())

        if risk:
            query = query.where(func.upper(Outbreak.risk) == risk.strip().upper())

        if district:
            query = (
                query.join(Outbreak.outbreak_cases)
                .join(OutbreakCase.case)
                .where(Case.description.ilike(f"%{district.strip()}%"))
                .distinct()
            )

        # Count total
        count_stmt = select(func.count()).select_from(query.subquery())
        total_res = await db.execute(count_stmt)
        total = total_res.scalar() or 0

        offset = (page - 1) * page_size
        paged_stmt = query.order_by(desc(Outbreak.first_detected_at), desc(Outbreak.id)).offset(offset).limit(page_size)
        res = await db.execute(paged_stmt)
        outbreaks = res.scalars().all()

        items = [OutbreakResponse.model_validate(ob) for ob in outbreaks]
        total_pages = math.ceil(total / page_size) if total > 0 else 1

        return OutbreakListResponse(
            items=items,
            page=page,
            page_size=page_size,
            total=total,
            total_pages=total_pages,
        )

    @classmethod
    async def _find_outbreak_orm(cls, db: AsyncSession, outbreak_id: str) -> Optional[Outbreak]:
        """
        Helper to find an Outbreak by outbreak_id code or integer PK.
        """
        stmt = select(Outbreak).where(
            or_(
                Outbreak.outbreak_id == outbreak_id.strip(),
                Outbreak.id == int(outbreak_id) if outbreak_id.isdigit() else False,
            )
        )
        res = await db.execute(stmt)
        return res.scalar_one_or_none()

    @classmethod
    async def get_outbreak_by_id(
        cls,
        db: AsyncSession,
        outbreak_id: str,
    ) -> Optional[OutbreakDetailResponse]:
        """
        Retrieve full details of an outbreak including center, statistics, and linked case objects.
        """
        outbreak = await cls._find_outbreak_orm(db, outbreak_id)
        if not outbreak:
            return None

        # Fetch linked cases
        case_stmt = (
            select(Case)
            .join(OutbreakCase, OutbreakCase.case_id == Case.id)
            .where(OutbreakCase.outbreak_id == outbreak.id)
            .order_by(Case.created_at.asc())
        )
        res = await db.execute(case_stmt)
        cases = res.scalars().all()

        formatted_cases = []
        for c in cases:
            formatted_cases.append(
                GovernmentCaseDetailItem(
                    case_id=f"CASE-{c.id:04d}" if not hasattr(c, "case_id") or not c.case_id else str(c.case_id),
                    animal_id=f"ANM-{c.animal_id}" if hasattr(c, "animal_id") and c.animal_id else None,
                    farm_id=f"FARM-{c.farmer_id}" if hasattr(c, "farmer_id") and c.farmer_id else None,
                    disease=outbreak.disease,
                    status=c.status,
                    severity="HIGH" if outbreak.risk == "HIGH" else "MEDIUM",
                    species="CATTLE",
                    latitude=c.latitude,
                    longitude=c.longitude,
                    village=getattr(c, "village", "Village"),
                    taluk=getattr(c, "taluk", "Taluk"),
                    district=getattr(c, "district", "District"),
                    reported_at=c.created_at,
                    verified_at=c.created_at,
                )
            )

        return OutbreakDetailResponse(
            outbreak_id=outbreak.outbreak_id,
            disease=outbreak.disease,
            status=outbreak.status,
            risk=outbreak.risk,
            first_detected_at=outbreak.first_detected_at,
            last_detected_at=outbreak.last_detected_at,
            created_at=outbreak.created_at,
            updated_at=outbreak.updated_at,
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
            cases=formatted_cases,
        )

    @classmethod
    async def get_outbreak_timeline(
        cls,
        db: AsyncSession,
        outbreak_id: str,
    ) -> Optional[List[OutbreakTimelineItem]]:
        """
        Retrieve chronologically sorted cases for an outbreak.
        """
        outbreak = await cls._find_outbreak_orm(db, outbreak_id)
        if not outbreak:
            return None

        case_stmt = (
            select(Case)
            .join(OutbreakCase, OutbreakCase.case_id == Case.id)
            .where(OutbreakCase.outbreak_id == outbreak.id)
            .order_by(Case.created_at.asc())
        )
        res = await db.execute(case_stmt)
        cases = res.scalars().all()

        return [
            OutbreakTimelineItem(
                case_id=f"CASE-{c.id:04d}" if not hasattr(c, "case_id") or not c.case_id else str(c.case_id),
                reported_at=c.created_at,
                status=c.status,
                severity="HIGH" if outbreak.risk == "HIGH" else "MEDIUM",
                species="CATTLE",
                village=getattr(c, "village", "Village"),
                district=getattr(c, "district", "District"),
            )
            for c in cases
        ]

    @classmethod
    async def get_outbreak_map_data(
        cls,
        db: AsyncSession,
        outbreak_id: str,
    ) -> Optional[OutbreakMapResponse]:
        """
        Retrieve geographic map payload containing center and linked case coordinates.
        """
        outbreak = await cls._find_outbreak_orm(db, outbreak_id)
        if not outbreak:
            return None

        case_stmt = (
            select(Case)
            .join(OutbreakCase, OutbreakCase.case_id == Case.id)
            .where(OutbreakCase.outbreak_id == outbreak.id)
        )
        res = await db.execute(case_stmt)
        cases = res.scalars().all()

        map_cases = [
            OutbreakMapCaseItem(
                case_id=f"CASE-{c.id:04d}" if not hasattr(c, "case_id") or not c.case_id else str(c.case_id),
                latitude=c.latitude or outbreak.center_latitude,
                longitude=c.longitude or outbreak.center_longitude,
                status=c.status,
                severity="HIGH" if outbreak.risk == "HIGH" else "MEDIUM",
                village=getattr(c, "village", "Village"),
            )
            for c in cases
        ]

        return OutbreakMapResponse(
            outbreak_id=outbreak.outbreak_id,
            center=OutbreakCenter(
                latitude=outbreak.center_latitude,
                longitude=outbreak.center_longitude,
            ),
            cases=map_cases,
        )

    @classmethod
    async def update_outbreak_status(
        cls,
        db: AsyncSession,
        outbreak_id: str,
        new_status: str,
    ) -> Optional[OutbreakResponse]:
        """
        Update status of an outbreak (ACTIVE, MONITORING, CONTROLLED, CLOSED).
        """
        outbreak = await cls._find_outbreak_orm(db, outbreak_id)
        if not outbreak:
            return None

        outbreak.status = new_status.strip().upper()
        outbreak.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(outbreak)

        return OutbreakResponse.model_validate(outbreak)

    @classmethod
    async def update_outbreak_risk(
        cls,
        db: AsyncSession,
        outbreak_id: str,
        new_risk: str,
    ) -> Optional[OutbreakResponse]:
        """
        Manually override/update the risk severity of an outbreak.
        """
        outbreak = await cls._find_outbreak_orm(db, outbreak_id)
        if not outbreak:
            return None

        outbreak.risk = new_risk.strip().upper()
        outbreak.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(outbreak)

        return OutbreakResponse.model_validate(outbreak)

    @classmethod
    async def refresh_outbreak_statistics(
        cls,
        db: AsyncSession,
        outbreak_id: str,
    ) -> Optional[OutbreakResponse]:
        """
        Recalculate an existing outbreak's statistics and center coordinates from its linked cases.
        """
        outbreak = await cls._find_outbreak_orm(db, outbreak_id)
        if not outbreak:
            return None

        case_stmt = (
            select(Case)
            .join(OutbreakCase, OutbreakCase.case_id == Case.id)
            .where(OutbreakCase.outbreak_id == outbreak.id)
        )
        res = await db.execute(case_stmt)
        cases = res.scalars().all()

        if cases:
            valid_coords = [c for c in cases if c.latitude is not None and c.longitude is not None]
            if valid_coords:
                outbreak.center_latitude = sum(c.latitude for c in valid_coords) / len(valid_coords)
                outbreak.center_longitude = sum(c.longitude for c in valid_coords) / len(valid_coords)
            outbreak.first_detected_at = min(c.created_at for c in cases)
            outbreak.last_detected_at = max(c.created_at for c in cases)
            outbreak.affected_farms = len({c.farmer_id for c in cases if hasattr(c, "farmer_id") and c.farmer_id is not None}) or len(cases)
            outbreak.affected_animals = len({c.animal_id for c in cases if hasattr(c, "animal_id") and c.animal_id is not None}) or len(cases)
            outbreak.confirmed_cases = sum(1 for c in cases if c.status.upper() in ["CONFIRMED", "UNDER_TREATMENT", "OPEN"])
            outbreak.suspected_cases = sum(1 for c in cases if c.status.upper() in ["SUSPECTED", "REPORTED", "PENDING"])
            outbreak.updated_at = datetime.now(timezone.utc)
            await db.commit()
            await db.refresh(outbreak)

        return OutbreakResponse.model_validate(outbreak)
