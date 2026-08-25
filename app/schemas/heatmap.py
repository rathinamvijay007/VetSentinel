from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class HeatmapFilters(BaseModel):
    disease: Optional[str] = None
    district: Optional[str] = None
    status: Optional[str] = None
    risk: Optional[str] = None
    days: int = 30


class HeatmapSummary(BaseModel):
    total_cases: int = 0
    affected_farms: int = 0
    affected_districts: int = 0
    high_intensity_zones: int = 0


class HeatmapPoint(BaseModel):
    latitude: float
    longitude: float
    intensity: float
    case_count: int
    affected_farms: int
    risk: str
    disease: str

    model_config = ConfigDict(from_attributes=True)


class HeatmapResponse(BaseModel):
    generated_at: datetime
    filters: HeatmapFilters
    summary: HeatmapSummary
    points: List[HeatmapPoint]


class DistrictSummaryItem(BaseModel):
    district: str
    case_count: int
    affected_farms: int
    risk: str
    intensity: float


class HeatmapDistrictSummaryResponse(BaseModel):
    districts: List[DistrictSummaryItem]


class HeatmapHotspot(BaseModel):
    rank: int
    latitude: float
    longitude: float
    intensity: float
    case_count: int
    affected_farms: int
    risk: str
    disease: str


class HeatmapHotspotsResponse(BaseModel):
    hotspots: List[HeatmapHotspot]


class GeoJSONGeometry(BaseModel):
    type: str = "Point"
    coordinates: List[float] = Field(description="[longitude, latitude]")


class GeoJSONProperties(BaseModel):
    intensity: float
    case_count: int
    affected_farms: int
    risk: str
    disease: str


class GeoJSONFeature(BaseModel):
    type: str = "Feature"
    geometry: GeoJSONGeometry
    properties: GeoJSONProperties


class GeoJSONFeatureCollection(BaseModel):
    type: str = "FeatureCollection"
    features: List[GeoJSONFeature]
