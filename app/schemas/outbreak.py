from datetime import datetime
from enum import Enum
from typing import Optional, List, Any
from pydantic import BaseModel, ConfigDict, Field


class OutbreakStatusEnum(str, Enum):
    ACTIVE = "ACTIVE"
    MONITORING = "MONITORING"
    CONTROLLED = "CONTROLLED"
    CLOSED = "CLOSED"


class OutbreakRiskEnum(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class OutbreakCenter(BaseModel):
    latitude: float = Field(..., example=12.6105)
    longitude: float = Field(..., example=77.2078)


class OutbreakStatistics(BaseModel):
    affected_farms: int = Field(default=0, example=8)
    affected_animals: int = Field(default=0, example=12)
    confirmed_cases: int = Field(default=0, example=9)
    suspected_cases: int = Field(default=0, example=3)


class OutbreakTimelineItem(BaseModel):
    case_id: str = Field(..., example="CASE-2026-LSD-001")
    reported_at: datetime
    status: str = Field(..., example="CONFIRMED")
    severity: str = Field(..., example="HIGH")
    species: Optional[str] = Field(None, example="CATTLE")
    village: Optional[str] = Field(None, example="Honganoor")
    district: Optional[str] = Field(None, example="Ramanagara")

    model_config = ConfigDict(from_attributes=True)


class OutbreakMapCaseItem(BaseModel):
    case_id: str = Field(..., example="CASE-2026-LSD-001")
    latitude: float = Field(..., example=12.6052)
    longitude: float = Field(..., example=77.2012)
    status: str = Field(..., example="CONFIRMED")
    severity: str = Field(..., example="HIGH")
    village: Optional[str] = Field(None, example="Honganoor")

    model_config = ConfigDict(from_attributes=True)


class OutbreakMapResponse(BaseModel):
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    center: OutbreakCenter
    cases: List[OutbreakMapCaseItem] = Field(default_factory=list)


class OutbreakBase(BaseModel):
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    disease: str = Field(..., example="Lumpy Skin Disease")
    status: str = Field(default="ACTIVE", example="ACTIVE")
    risk: str = Field(default="HIGH", example="HIGH")
    first_detected_at: datetime
    last_detected_at: datetime
    center_latitude: float = Field(..., example=12.6105)
    center_longitude: float = Field(..., example=77.2078)
    affected_farms: int = Field(default=0, example=8)
    affected_animals: int = Field(default=0, example=12)
    confirmed_cases: int = Field(default=0, example=9)
    suspected_cases: int = Field(default=0, example=3)


class OutbreakCreate(OutbreakBase):
    pass


class OutbreakResponse(OutbreakBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class OutbreakListResponse(BaseModel):
    items: List[OutbreakResponse]
    page: int = Field(..., example=1)
    page_size: int = Field(..., example=20)
    total: int = Field(..., example=2)
    total_pages: int = Field(..., example=1)


class GovernmentCaseDetailItem(BaseModel):
    case_id: str = Field(..., example="CASE-2026-LSD-001")
    animal_id: Optional[str] = Field(None, example="ANM-LSD-001")
    farm_id: Optional[str] = Field(None, example="FARM-RAM-001")
    disease: str = Field(..., example="Lumpy Skin Disease")
    status: str = Field(..., example="CONFIRMED")
    severity: str = Field(..., example="HIGH")
    species: Optional[str] = Field(None, example="CATTLE")
    latitude: Optional[float] = Field(None, example=12.6052)
    longitude: Optional[float] = Field(None, example=77.2012)
    village: Optional[str] = Field(None, example="Honganoor")
    taluk: Optional[str] = Field(None, example="Channapatna")
    district: Optional[str] = Field(None, example="Ramanagara")
    reported_at: datetime
    verified_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class OutbreakDetailResponse(BaseModel):
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    disease: str = Field(..., example="Lumpy Skin Disease")
    status: str = Field(..., example="ACTIVE")
    risk: str = Field(..., example="HIGH")
    first_detected_at: datetime
    last_detected_at: datetime
    created_at: datetime
    updated_at: datetime
    center: OutbreakCenter
    statistics: OutbreakStatistics
    cases: List[GovernmentCaseDetailItem] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class OutbreakStatusUpdate(BaseModel):
    status: OutbreakStatusEnum = Field(..., example="MONITORING")


class OutbreakRiskUpdate(BaseModel):
    risk: OutbreakRiskEnum = Field(..., example="HIGH")


class OutbreakDetectionResult(BaseModel):
    message: str = Field(..., example="Outbreak detection completed successfully")
    outbreaks_detected: int = Field(..., example=2)
    new_outbreaks: int = Field(..., example=2)
    updated_outbreaks: int = Field(..., example=0)
    outbreaks: List[OutbreakResponse] = Field(default_factory=list)


class OutbreakCaseBase(BaseModel):
    outbreak_id: int
    case_id: int
    added_at: Optional[datetime] = Field(default_factory=datetime.utcnow)


class OutbreakCaseResponse(OutbreakCaseBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


# Backward-compatible alias
OutbreakCaseTimelineItem = OutbreakTimelineItem
