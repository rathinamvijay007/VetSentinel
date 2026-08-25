"""
M8 Outbreak Heatmap & Spatial Intelligence Service for VetSentinel.
Implements deterministic spatial grid binning, normalized disease-intensity scoring,
district-level aggregation, hotspot ranking, and GeoJSON (RFC 7946) payload generation.

DISCLAIMER: This is a software decision-support visualization for the Smart India Hackathon.
Spatial disease intensity scores represent reported case concentrations and spatial clusters,
and do not constitute authoritative clinical diagnoses or proof of pathogen transmission.
"""
from datetime import datetime, timedelta, timezone
from typing import List, Dict, Tuple, Optional, Any
from collections import defaultdict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.models.case import Case
from app.services.outbreak_service import OutbreakService
from app.schemas.heatmap import (
    HeatmapPoint,
    HeatmapSummary,
    HeatmapFilters,
    HeatmapResponse,
    HeatmapDistrictItem,
    HeatmapDistrictSummaryResponse,
    HeatmapHotspotItem,
    HeatmapHotspotsResponse,
    GeoJSONGeometry,
    GeoJSONFeature,
    GeoJSONFeatureCollection,
)

# Geographic Grid Precision (~0.03 degrees is approx 3.3 km at equator)
GRID_RESOLUTION_DEG: float = 0.03


class HeatmapService:
    """
    Spatial Disease Intelligence & Heatmap Aggregation Engine.
    """

    @classmethod
    async def _fetch_filtered_cases(
        cls,
        db: AsyncSession,
        disease: Optional[str] = None,
        district: Optional[str] = None,
        status: Optional[str] = None,
        days: int = 30,
    ) -> List[Case]:
        """
        Executes an optimized single SQL query to retrieve relevant clinical cases within time window.
        """
        query = select(Case).where(
            Case.latitude.isnot(None),
            Case.longitude.isnot(None),
        )

        # Time window filter (default 30 days)
        cutoff_date = datetime.now(timezone.utc) - timedelta(days=days)
        query = query.where(Case.created_at >= cutoff_date)

        # Status filter (default to active cases)
        if status:
            query = query.where(func.upper(Case.status) == status.strip().upper())
        else:
            query = query.where(func.upper(Case.status).notin_(["RESOLVED", "RECOVERED", "CLOSED"]))

        # Disease filter
        if disease:
            disease_clean = disease.strip()
            if disease_clean.upper() == "LSD":
                query = query.where(Case.description.ilike("%Lumpy Skin%"))
            elif disease_clean.upper() == "FMD":
                query = query.where(Case.description.ilike("%Foot and Mouth%"))
            else:
                query = query.where(Case.description.ilike(f"%{disease_clean}%"))

        # District filter
        if district:
            query = query.where(Case.description.ilike(f"%{district.strip()}%"))

        res = await db.execute(query.order_by(Case.created_at.desc()))
        return res.scalars().all()

    @classmethod
    def _aggregate_cases_into_points(
        cls,
        cases: List[Case],
        risk_filter: Optional[str] = None,
    ) -> List[HeatmapPoint]:
        """
        Aggregates individual cases into geographic cells/bins using deterministic grid snapping.
        Calculates cell center, counts, distinct farms, risk classification, and normalized intensity.
        """
        if not cases:
            return []

        # 1. Group cases into spatial bins (snapped lat/lon and inferred disease)
        bins: Dict[Tuple[float, float, str], List[Case]] = defaultdict(list)
        for c in cases:
            desc_lower = (c.description or "").lower()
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

            snapped_lat = round(round(c.latitude / GRID_RESOLUTION_DEG) * GRID_RESOLUTION_DEG, 4)
            snapped_lon = round(round(c.longitude / GRID_RESOLUTION_DEG) * GRID_RESOLUTION_DEG, 4)
            bins[(snapped_lat, snapped_lon, disease_name)].append(c)

        # 2. Extract cell statistics
        raw_cells = []
        for (snap_lat, snap_lon, disease_name), cell_cases in bins.items():
            case_count = len(cell_cases)
            avg_lat = sum(c.latitude for c in cell_cases) / case_count
            avg_lon = sum(c.longitude for c in cell_cases) / case_count
            distinct_farms = len({c.farmer_id for c in cell_cases if hasattr(c, "farmer_id") and c.farmer_id is not None}) or case_count

            # Extract district if mentioned in description
            districts = []
            for c in cell_cases:
                desc = (c.description or "")
                if "Ramanagara" in desc:
                    districts.append("Ramanagara")
                elif "Kolar" in desc:
                    districts.append("Kolar")
                elif "Haveri" in desc:
                    districts.append("Haveri")
                elif "Bagalkot" in desc:
                    districts.append("Bagalkot")
            primary_district = districts[0] if districts else "District Center"

            cell_risk = OutbreakService.calculate_outbreak_risk(case_count)

            if risk_filter and cell_risk.upper() != risk_filter.strip().upper():
                continue

            raw_cells.append({
                "latitude": round(avg_lat, 4),
                "longitude": round(avg_lon, 4),
                "case_count": case_count,
                "affected_farms": distinct_farms,
                "risk": cell_risk,
                "disease": disease_name,
                "district": primary_district,
            })

        if not raw_cells:
            return []

        # 3. Calculate Normalized Intensity (0.0 to 1.0)
        max_case_count = max(cell["case_count"] for cell in raw_cells)

        points = []
        for cell in raw_cells:
            if max_case_count > 0:
                normalized_intensity = round(cell["case_count"] / max_case_count, 2)
            else:
                normalized_intensity = 0.0

            normalized_intensity = max(0.0, min(1.0, normalized_intensity))

            points.append(
                HeatmapPoint(
                    latitude=cell["latitude"],
                    longitude=cell["longitude"],
                    intensity=normalized_intensity,
                    case_count=cell["case_count"],
                    affected_farms=cell["affected_farms"],
                    risk=cell["risk"],
                    disease=cell["disease"],
                    district=cell["district"],
                )
            )

        points.sort(key=lambda p: (p.intensity, p.case_count), reverse=True)
        return points

    @classmethod
    async def get_heatmap_data(
        cls,
        db: AsyncSession,
        disease: Optional[str] = None,
        district: Optional[str] = None,
        status: Optional[str] = None,
        risk: Optional[str] = None,
        days: int = 30,
    ) -> HeatmapResponse:
        """
        Generates full heatmap data response with summary and aggregated spatial points.
        """
        cases = await cls._fetch_filtered_cases(
            db=db,
            disease=disease,
            district=district,
            status=status,
            days=days,
        )

        points = cls._aggregate_cases_into_points(cases=cases, risk_filter=risk)

        total_cases = len(cases)
        affected_farms = len({c.farmer_id for c in cases if hasattr(c, "farmer_id") and c.farmer_id is not None}) or total_cases
        affected_districts = len({p.district for p in points if p.district}) or (1 if total_cases > 0 else 0)
        high_intensity_zones = sum(1 for p in points if p.intensity >= 0.7 or p.risk in ["HIGH", "CRITICAL"])

        return HeatmapResponse(
            generated_at=datetime.now(timezone.utc),
            filters=HeatmapFilters(
                disease=disease,
                district=district,
                status=status,
                risk=risk,
                days=days,
            ),
            summary=HeatmapSummary(
                total_cases=total_cases,
                affected_farms=affected_farms,
                affected_districts=affected_districts,
                high_intensity_zones=high_intensity_zones,
            ),
            points=points,
        )

    @classmethod
    async def get_district_summary(
        cls,
        db: AsyncSession,
        disease: Optional[str] = None,
        district: Optional[str] = None,
        status: Optional[str] = None,
        risk: Optional[str] = None,
        days: int = 30,
    ) -> HeatmapDistrictSummaryResponse:
        """
        Generates district-level rollups of case counts, affected farms, risk, and relative intensity.
        """
        cases = await cls._fetch_filtered_cases(
            db=db,
            disease=disease,
            district=district,
            status=status,
            days=days,
        )

        if not cases:
            return HeatmapDistrictSummaryResponse(districts=[])

        district_cases: Dict[str, List[Case]] = defaultdict(list)
        for c in cases:
            desc = (c.description or "")
            if "Ramanagara" in desc:
                dist_name = "Ramanagara"
            elif "Kolar" in desc:
                dist_name = "Kolar"
            elif "Haveri" in desc:
                dist_name = "Haveri"
            elif "Bagalkot" in desc:
                dist_name = "Bagalkot"
            else:
                dist_name = "Central District"
            district_cases[dist_name].append(c)

        max_cases_in_district = max(len(clist) for clist in district_cases.values()) if district_cases else 1

        districts_list = []
        for dist_name, dcases in district_cases.items():
            count = len(dcases)
            farms_count = len({c.farmer_id for c in dcases if hasattr(c, "farmer_id") and c.farmer_id is not None}) or count
            dist_risk = OutbreakService.calculate_outbreak_risk(count)

            if risk and dist_risk.upper() != risk.strip().upper():
                continue

            intensity = round(count / max_cases_in_district, 2)
            districts_list.append(
                HeatmapDistrictItem(
                    district=dist_name,
                    case_count=count,
                    affected_farms=farms_count,
                    risk=dist_risk,
                    intensity=max(0.0, min(1.0, intensity)),
                )
            )

        districts_list.sort(key=lambda d: (d.intensity, d.case_count), reverse=True)
        return HeatmapDistrictSummaryResponse(districts=districts_list)

    @classmethod
    async def get_top_hotspots(
        cls,
        db: AsyncSession,
        disease: Optional[str] = None,
        district: Optional[str] = None,
        status: Optional[str] = None,
        risk: Optional[str] = None,
        days: int = 30,
        limit: int = 10,
    ) -> HeatmapHotspotsResponse:
        """
        Retrieves top disease concentration hotspots ranked by intensity score.
        """
        limit = max(1, min(limit, 50))
        cases = await cls._fetch_filtered_cases(
            db=db,
            disease=disease,
            district=district,
            status=status,
            days=days,
        )

        points = cls._aggregate_cases_into_points(cases=cases, risk_filter=risk)

        hotspots = []
        for rank, p in enumerate(points[:limit], start=1):
            hotspots.append(
                HeatmapHotspotItem(
                    rank=rank,
                    latitude=p.latitude,
                    longitude=p.longitude,
                    intensity=p.intensity,
                    case_count=p.case_count,
                    affected_farms=p.affected_farms,
                    risk=p.risk,
                    disease=p.disease,
                    district=p.district,
                )
            )

        return HeatmapHotspotsResponse(hotspots=hotspots)

    @classmethod
    async def get_geojson_features(
        cls,
        db: AsyncSession,
        disease: Optional[str] = None,
        district: Optional[str] = None,
        status: Optional[str] = None,
        risk: Optional[str] = None,
        days: int = 30,
    ) -> GeoJSONFeatureCollection:
        """
        Produces an RFC 7946 compliant GeoJSON FeatureCollection with [longitude, latitude] coordinates.
        """
        cases = await cls._fetch_filtered_cases(
            db=db,
            disease=disease,
            district=district,
            status=status,
            days=days,
        )

        points = cls._aggregate_cases_into_points(cases=cases, risk_filter=risk)

        features: List[GeoJSONFeature] = []
        for p in points:
            features.append(
                GeoJSONFeature(
                    type="Feature",
                    geometry=GeoJSONGeometry(
                        type="Point",
                        coordinates=[p.longitude, p.latitude],  # [lon, lat] per RFC 7946
                    ),
                    properties={
                        "intensity": p.intensity,
                        "case_count": p.case_count,
                        "affected_farms": p.affected_farms,
                        "risk": p.risk,
                        "disease": p.disease,
                        "district": p.district,
                    },
                )
            )

        return GeoJSONFeatureCollection(
            type="FeatureCollection",
            features=features,
        )
