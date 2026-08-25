from datetime import datetime
from typing import List, Optional, Dict
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ContainmentPlanCreate(BaseModel):
    outbreak_id: str = Field(..., description="Target Outbreak Identifier (e.g. OB-001)")
    radius_km: float = Field(5.0, gt=0, le=50.0, description="Containment/Ring radius in km (0 < r <= 50)")


class ContainmentSummary(BaseModel):
    farms_inside: int = 0
    animals_inside: int = 0
    vaccinated_animals: int = 0
    unvaccinated_animals: int = 0
    vaccines_required: int = 0


class ContainmentResources(BaseModel):
    veterinary_teams_required: int = 0
    mobile_units_required: int = 0


class ContainmentFarmItem(BaseModel):
    farm_id: str
    owner_name: Optional[str] = None
    village: Optional[str] = None
    taluk: Optional[str] = None
    district: Optional[str] = None
    latitude: float
    longitude: float
    distance_from_outbreak_km: float
    animal_count: int = 0
    vaccinated_count: int = 0
    unvaccinated_count: int = 0

    model_config = ConfigDict(from_attributes=True)


class ContainmentPlanResponse(BaseModel):
    containment_id: str
    outbreak_id: str
    radius_km: float
    summary: ContainmentSummary
    resources: ContainmentResources
    status: str
    created_at: Optional[datetime] = None
    approved_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class ContainmentCenter(BaseModel):
    latitude: float
    longitude: float


class ContainmentPlanDetailResponse(BaseModel):
    containment_id: str
    outbreak_id: str
    disease: Optional[str] = None
    outbreak_risk: Optional[str] = None
    radius_km: float
    center: Optional[ContainmentCenter] = None
    summary: ContainmentSummary
    resources: ContainmentResources
    status: str
    created_at: Optional[datetime] = None
    approved_at: Optional[datetime] = None
    farms: List[ContainmentFarmItem] = Field(default_factory=list)


class ContainmentPlanListResponse(BaseModel):
    items: List[ContainmentPlanResponse]
    page: int = 1
    page_size: int = 20
    total: int = 0
    total_pages: int = 1


class ContainmentMapFarmItem(BaseModel):
    farm_id: str
    latitude: float
    longitude: float
    distance_km: float
    animal_count: int = 0


class ContainmentMapResponse(BaseModel):
    containment_id: str
    center: ContainmentCenter
    radius_km: float
    farms: List[ContainmentMapFarmItem] = Field(default_factory=list)


class ContainmentStatusUpdate(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        allowed = {"DRAFT", "PENDING_APPROVAL", "APPROVED", "ACTIVE", "COMPLETED"}
        val = v.strip().upper()
        if val not in allowed:
            raise ValueError(f"Status must be one of: {', '.join(sorted(allowed))}")
        return val
