"""
M8 Outbreak Heatmap & Spatial Intelligence Service Layer
Provides deterministic spatial aggregation, relative density normalization,
district-level surveillance statistics, top hotspot rankings, and GeoJSON export.

Intensity Normalization Formula:
--------------------------------
Given a set of aggregated spatial grid cells {B_1, B_2, ... B_n} with case counts {C_1, C_2, ... C_n}:
Let C_max = max(C_1, C_2, ... C_n).
If C_max == 0:
    intensity = 0.0
If C_max == 1:
    intensity = 1.0
Otherwise:
    intensity = round(0.20 + 0.80 * (C_i / C_max), 4)

This guarantees:
1. Bounded strictly in the [0.0, 1.0] range.
2. The highest-density cluster evaluates to 1.0.
3. Lower-density cells receive transparent, deterministic scores proportional to case concentration.
"""

from datetime import datetime, timezone, timedelta
from typing import List, Optional, Dict, Any, Tuple
from collections import defaultdict

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.outbreak import Outbreak, OutbreakCase
from app.models.case import Case
from app.models.ai_assessment import AIAssessment
from app.schemas.heatmap import (
    HeatmapFilters,
    HeatmapSummary,
    HeatmapPoint,
    HeatmapResponse,
    DistrictSummaryItem,
    HeatmapDistrictSummaryResponse,
    HeatmapHotspot,
    HeatmapHotspotsResponse,
    GeoJSONGeometry,
    GeoJSONProperties,
    GeoJSONFeature,
    GeoJSONFeatureCollection,
)

# Risk priority ordering for determining cell risk level
RISK_ORDER = {"CRITICAL": 4, "HIGH": 3, "MEDIUM": 2, "LOW": 1}
RISK_REVERSE = {4: "CRITICAL", 3: "HIGH", 2: "MEDIUM", 1: "LOW"}


def _get_highest_risk(risks: List[str]) -> str:
    if not risks:
        return "MEDIUM"
    max_val = max(RISK_ORDER.get(r.upper(), 1) for r in risks)
    return RISK_REVERSE.get(max_val, "MEDIUM")


async def _fetch_filtered_case_records(
    db: AsyncSession,
    disease: Optional[str] = None,
    district: Optional[str] = None,
    status_filter: Optional[str] = None,
    risk_filter: Optional[str] = None,
    days: int = 30,
) -> List[Dict[str, Any]]:
    """
    Fetch relevant case records from PostgreSQL with location, disease, risk, and district data.
    Queries both OutbreakCase links and Case records to ensure full coverage of clinical and surveillance data.
    """
    cutoff_date = datetime.now(timezone.utc) - timedelta(days=days)
    records: List[Dict[str, Any]] = []

    # 1. Query OutbreakCase links with linked Case
    oc_query = (
        select(OutbreakCase)
        .options(selectinload(OutbreakCase.case), selectinload(OutbreakCase.outbreak))
        .where(OutbreakCase.created_at >= cutoff_date)
    )

    if district:
        oc_query = oc_query.where(OutbreakCase.district.ilike(f"%{district.strip()}%"))
    if disease:
        oc_query = oc_query.where(OutbreakCase.disease.ilike(f"%{disease.strip()}%"))
    if status_filter:
        oc_query = oc_query.where(OutbreakCase.status == status_filter.strip().upper())

    oc_result = await db.execute(oc_query)
    outbreak_cases = oc_result.scalars().all()

    seen_case_ids = set()

    for oc in outbreak_cases:
        case_obj = oc.case
        lat = oc.latitude or (case_obj.latitude if case_obj else None)
        lng = oc.longitude or (case_obj.longitude if case_obj else None)

        if lat is None or lng is None:
            continue

        c_disease = oc.disease or (case_obj.description if case_obj else "Lumpy Skin Disease")
        c_risk = oc.severity or (oc.outbreak.risk if oc.outbreak else "HIGH")
        c_district = oc.district or "Ramanagara"
        c_farmer_id = case_obj.farmer_id if case_obj else oc.id
        c_case_id = oc.case_id

        if risk_filter and c_risk.upper() != risk_filter.strip().upper():
            continue

        seen_case_ids.add(c_case_id)
        records.append({
            "case_id": c_case_id,
            "farmer_id": c_farmer_id,
            "latitude": float(lat),
            "longitude": float(lng),
            "disease": c_disease,
            "risk": c_risk,
            "district": c_district,
            "created_at": oc.reported_at or oc.created_at,
        })

    # 2. Query general Case records with valid GPS coordinates not yet included
    case_query = (
        select(Case)
        .options(selectinload(Case.ai_assessments))
        .where(
            Case.latitude.isnot(None),
            Case.longitude.isnot(None),
            Case.created_at >= cutoff_date,
        )
    )

    if status_filter:
        case_query = case_query.where(Case.status == status_filter.strip().upper())

    c_result = await db.execute(case_query)
    cases = c_result.scalars().all()

    for c in cases:
        if c.id in seen_case_ids:
            continue

        c_disease = "Lumpy Skin Disease"
        c_risk = "MEDIUM"
        if c.ai_assessments:
            c_disease = c.ai_assessments[0].possible_condition or c.description or c_disease
            c_risk = c.ai_assessments[0].risk_level or c_risk
        elif c.description:
            c_disease = c.description

        if disease and disease.strip().lower() not in c_disease.lower():
            continue
        if risk_filter and c_risk.upper() != risk_filter.strip().upper():
            continue

        c_district = "Ramanagara"  # Default surveillance cluster

        if district and district.strip().lower() not in c_district.lower():
            continue

        records.append({
            "case_id": c.id,
            "farmer_id": c.farmer_id,
            "latitude": float(c.latitude),
            "longitude": float(c.longitude),
            "disease": c_disease,
            "risk": c_risk,
            "district": c_district,
            "created_at": c.created_at,
        })

    return records


def _aggregate_spatial_cells(
    records: List[Dict[str, Any]],
    grid_size: float = 0.02,  # ~2.2 km resolution
) -> List[HeatmapPoint]:
    """
    Groups raw spatial case records into deterministic geographic grid cells.
    Calculates cell centroid, farm count, dominant disease, highest risk, and normalized intensity.
    """
    if not records:
        return []

    # Bin records by (grid_lat, grid_lng, disease)
    bins: Dict[Tuple[float, float, str], Dict[str, Any]] = defaultdict(lambda: {
        "latitudes": [],
        "longitudes": [],
        "farmer_ids": set(),
        "risks": [],
        "count": 0,
        "district_counts": defaultdict(int),
    })

    for r in records:
        grid_lat = round(r["latitude"] / grid_size) * grid_size
        grid_lng = round(r["longitude"] / grid_size) * grid_size
        d_key = r["disease"]

        cell = bins[(round(grid_lat, 4), round(grid_lng, 4), d_key)]
        cell["latitudes"].append(r["latitude"])
        cell["longitudes"].append(r["longitude"])
        cell["farmer_ids"].add(r["farmer_id"])
        cell["risks"].append(r["risk"])
        cell["count"] += 1
        cell["district_counts"][r["district"]] += 1

    # Find maximum case count across all cells for relative intensity normalization
    max_count = max((cell["count"] for cell in bins.values()), default=1)

    points: List[HeatmapPoint] = []
    for (g_lat, g_lng, d_name), cell in bins.items():
        c_count = cell["count"]
        
        # Transparent, deterministic intensity calculation
        if max_count <= 0:
            intensity = 0.0
        elif max_count == 1:
            intensity = 1.0
        else:
            intensity = round(0.20 + 0.80 * (c_count / max_count), 4)

        intensity = min(1.0, max(0.0, intensity))
        avg_lat = round(sum(cell["latitudes"]) / len(cell["latitudes"]), 6)
        avg_lng = round(sum(cell["longitudes"]) / len(cell["longitudes"]), 6)
        highest_risk = _get_highest_risk(cell["risks"])

        points.append(
            HeatmapPoint(
                latitude=avg_lat,
                longitude=avg_lng,
                intensity=intensity,
                case_count=c_count,
                affected_farms=len(cell["farmer_ids"]),
                risk=highest_risk,
                disease=d_name,
            )
        )

    # Sort descending by intensity then case_count
    points.sort(key=lambda p: (p.intensity, p.case_count), reverse=True)
    return points


async def get_heatmap_data(
    db: AsyncSession,
    disease: Optional[str] = None,
    district: Optional[str] = None,
    status_filter: Optional[str] = None,
    risk_filter: Optional[str] = None,
    days: int = 30,
) -> HeatmapResponse:
    """
    Generates frontend-ready spatial disease-intensity points and summary metrics.
    """
    records = await _fetch_filtered_case_records(
        db=db,
        disease=disease,
        district=district,
        status_filter=status_filter,
        risk_filter=risk_filter,
        days=days,
    )

    points = _aggregate_spatial_cells(records)

    total_cases = sum(p.case_count for p in points)
    all_farms = set()
    all_districts = set()

    for r in records:
        all_farms.add(r["farmer_id"])
        all_districts.add(r["district"])

    high_intensity_zones = sum(1 for p in points if p.intensity >= 0.70)

    summary = HeatmapSummary(
        total_cases=total_cases,
        affected_farms=len(all_farms),
        affected_districts=len(all_districts),
        high_intensity_zones=high_intensity_zones,
    )

    filters = HeatmapFilters(
        disease=disease,
        district=district,
        status=status_filter,
        risk=risk_filter,
        days=days,
    )

    return HeatmapResponse(
        generated_at=datetime.now(timezone.utc),
        filters=filters,
        summary=summary,
        points=points,
    )


async def get_district_summary(
    db: AsyncSession,
    disease: Optional[str] = None,
    status_filter: Optional[str] = None,
    risk_filter: Optional[str] = None,
    days: int = 30,
) -> HeatmapDistrictSummaryResponse:
    """
    Aggregates spatial disease intelligence at the administrative district level.
    """
    records = await _fetch_filtered_case_records(
        db=db,
        disease=disease,
        status_filter=status_filter,
        risk_filter=risk_filter,
        days=days,
    )

    if not records:
        return HeatmapDistrictSummaryResponse(districts=[])

    district_map: Dict[str, Dict[str, Any]] = defaultdict(lambda: {
        "case_count": 0,
        "farmer_ids": set(),
        "risks": [],
    })

    for r in records:
        d_name = r["district"]
        district_map[d_name]["case_count"] += 1
        district_map[d_name]["farmer_ids"].add(r["farmer_id"])
        district_map[d_name]["risks"].append(r["risk"])

    max_cases = max((d["case_count"] for d in district_map.values()), default=1)

    items: List[DistrictSummaryItem] = []
    for d_name, d_data in district_map.items():
        c_count = d_data["case_count"]
        if max_cases <= 1:
            intensity = 1.0
        else:
            intensity = round(0.20 + 0.80 * (c_count / max_cases), 4)

        items.append(
            DistrictSummaryItem(
                district=d_name,
                case_count=c_count,
                affected_farms=len(d_data["farmer_ids"]),
                risk=_get_highest_risk(d_data["risks"]),
                intensity=min(1.0, max(0.0, intensity)),
            )
        )

    items.sort(key=lambda d: (d.intensity, d.case_count), reverse=True)
    return HeatmapDistrictSummaryResponse(districts=items)


async def get_hotspots(
    db: AsyncSession,
    limit: int = 10,
    disease: Optional[str] = None,
    district: Optional[str] = None,
    status_filter: Optional[str] = None,
    risk_filter: Optional[str] = None,
    days: int = 30,
) -> HeatmapHotspotsResponse:
    """
    Returns the top ranked disease hotspot cells.
    """
    records = await _fetch_filtered_case_records(
        db=db,
        disease=disease,
        district=district,
        status_filter=status_filter,
        risk_filter=risk_filter,
        days=days,
    )

    points = _aggregate_spatial_cells(records)

    hotspots: List[HeatmapHotspot] = []
    for rank, p in enumerate(points[:limit], start=1):
        hotspots.append(
            HeatmapHotspot(
                rank=rank,
                latitude=p.latitude,
                longitude=p.longitude,
                intensity=p.intensity,
                case_count=p.case_count,
                affected_farms=p.affected_farms,
                risk=p.risk,
                disease=p.disease,
            )
        )

    return HeatmapHotspotsResponse(hotspots=hotspots)


async def get_geojson_features(
    db: AsyncSession,
    disease: Optional[str] = None,
    district: Optional[str] = None,
    status_filter: Optional[str] = None,
    risk_filter: Optional[str] = None,
    days: int = 30,
) -> GeoJSONFeatureCollection:
    """
    Generates standard GeoJSON FeatureCollection formatted as [longitude, latitude].
    """
    records = await _fetch_filtered_case_records(
        db=db,
        disease=disease,
        district=district,
        status_filter=status_filter,
        risk_filter=risk_filter,
        days=days,
    )

    points = _aggregate_spatial_cells(records)

    features: List[GeoJSONFeature] = []
    for p in points:
        features.append(
            GeoJSONFeature(
                type="Feature",
                geometry=GeoJSONGeometry(
                    type="Point",
                    coordinates=[p.longitude, p.latitude],  # GeoJSON standard: [lon, lat]
                ),
                properties=GeoJSONProperties(
                    intensity=p.intensity,
                    case_count=p.case_count,
                    affected_farms=p.affected_farms,
                    risk=p.risk,
                    disease=p.disease,
                ),
            )
        )

    return GeoJSONFeatureCollection(type="FeatureCollection", features=features)
