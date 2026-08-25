from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


class OutbreakResponse(BaseModel):
    outbreak_id: str
    disease: str
    status: str
    risk: str
    first_detected_at: Optional[datetime] = None
    last_detected_at: Optional[datetime] = None
    center_latitude: Optional[float] = None
    center_longitude: Optional[float] = None
    affected_farms: int = 0
    affected_animals: int = 0
    confirmed_cases: int = 0
    suspected_cases: int = 0
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class OutbreakListResponse(BaseModel):
    items: List[OutbreakResponse]
    page: int = 1
    page_size: int = 20
    total: int = 0
    total_pages: int = 1


class OutbreakCenter(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class OutbreakStatistics(BaseModel):
    affected_farms: int = 0
    affected_animals: int = 0
    confirmed_cases: int = 0
    suspected_cases: int = 0


class OutbreakCaseItem(BaseModel):
    case_id: str | int
    animal_id: Optional[int] = None
    farm_id: Optional[int] = None
    disease: Optional[str] = None
    status: Optional[str] = None
    severity: Optional[str] = None
    species: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    village: Optional[str] = None
    taluk: Optional[str] = None
    district: Optional[str] = None
    reported_at: Optional[datetime] = None
    verified_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class OutbreakDetailResponse(BaseModel):
    outbreak_id: str
    disease: str
    status: str
    risk: str
    center: OutbreakCenter
    statistics: OutbreakStatistics
    cases: List[OutbreakCaseItem] = Field(default_factory=list)


class OutbreakTimelineItem(BaseModel):
    case_id: str | int
    reported_at: Optional[datetime] = None
    status: Optional[str] = None
    severity: Optional[str] = None


class OutbreakMapCaseItem(BaseModel):
    case_id: str | int
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: Optional[str] = None
    severity: Optional[str] = None


class OutbreakMapResponse(BaseModel):
    outbreak_id: str
    center: OutbreakCenter
    cases: List[OutbreakMapCaseItem] = Field(default_factory=list)


class OutbreakStatusUpdate(BaseModel):
    status: str

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        allowed = {"ACTIVE", "MONITORING", "CONTROLLED", "CLOSED"}
        val = v.strip().upper()
        if val not in allowed:
            raise ValueError(f"Status must be one of: {', '.join(sorted(allowed))}")
        return val


class OutbreakRiskUpdate(BaseModel):
    risk: str

    @field_validator("risk")
    @classmethod
    def validate_risk(cls, v: str) -> str:
        allowed = {"LOW", "MEDIUM", "HIGH", "CRITICAL"}
        val = v.strip().upper()
        if val not in allowed:
            raise ValueError(f"Risk must be one of: {', '.join(sorted(allowed))}")
        return val
