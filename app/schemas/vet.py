from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class VetResponse(BaseModel):
    id: int
    name: str
    phone: str
    type: str
    specialization: Optional[str] = None
    latitude: float
    longitude: float
    is_available: bool
    distance_km: Optional[float] = Field(None, description="Distance from requested location in km")
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VetAvailabilityResponse(BaseModel):
    vet_id: int
    is_available: bool


class VetLocationResponse(BaseModel):
    vet_id: int
    latitude: float
    longitude: float
