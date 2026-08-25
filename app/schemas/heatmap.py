from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class HeatmapPoint(BaseModel):
    latitude: float = Field(..., example=12.6114)
    longitude: float = Field(..., example=77.2065)
    intensity: float = Field(..., example=0.92, description="Normalized disease concentration score between 0.0 and 1.0")
    case_count: int = Field(..., example=12)
    affected_farms: int = Field(..., example=8)
    risk: str = Field(..., example="HIGH")
    disease: str = Field(..., example="Lumpy Skin Disease")
    district: Optional[str] = Field(None, example="Ramanagara")

    model_config = ConfigDict(from_attributes=True)


class HeatmapSummary(BaseModel):
    total_cases: int = Field(..., example=26)
    affected_farms: int = Field(..., example=18)
    affected_districts: int = Field(..., example=8)
    high_intensity_zones: int = Field(..., example=2)


class HeatmapFilters(BaseModel):
    disease: Optional[str] = None
    district: Optional[str] = None
    status: Optional[str] = None
    risk: Optional[str] = None
    days: int = Field(default=30, example=30)


class HeatmapResponse(BaseModel):
    generated_at: datetime = Field(default_factory=datetime.utcnow)
    filters: HeatmapFilters
    summary: HeatmapSummary
    points: List[HeatmapPoint] = Field(default_factory=list)


class HeatmapDistrictItem(BaseModel):
    district: str = Field(..., example="Ramanagara")
    case_count: int = Field(..., example=12)
    affected_farms: int = Field(..., example=8)
    risk: str = Field(..., example="HIGH")
    intensity: float = Field(..., example=1.0)


class HeatmapDistrictSummaryResponse(BaseModel):
    districts: List[HeatmapDistrictItem] = Field(default_factory=list)


class HeatmapHotspotItem(BaseModel):
    rank: int = Field(..., example=1)
    latitude: float = Field(..., example=12.6114)
    longitude: float = Field(..., example=77.2065)
    intensity: float = Field(..., example=1.0)
    case_count: int = Field(..., example=12)
    affected_farms: int = Field(..., example=8)
    risk: str = Field(..., example="HIGH")
    disease: str = Field(..., example="Lumpy Skin Disease")
    district: Optional[str] = Field(None, example="Ramanagara")


class HeatmapHotspotsResponse(BaseModel):
    hotspots: List[HeatmapHotspotItem] = Field(default_factory=list)


class GeoJSONGeometry(BaseModel):
    type: str = Field(default="Point", example="Point")
    coordinates: List[float] = Field(..., example=[77.2065, 12.6114], description="[longitude, latitude] in accordance with GeoJSON RFC 7946")


class GeoJSONFeature(BaseModel):
    type: str = Field(default="Feature", example="Feature")
    geometry: GeoJSONGeometry
    properties: Dict[str, Any] = Field(default_factory=dict)


class GeoJSONFeatureCollection(BaseModel):
    type: str = Field(default="FeatureCollection", example="FeatureCollection")
    features: List[GeoJSONFeature] = Field(default_factory=list)
