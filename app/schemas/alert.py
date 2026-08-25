from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field


class AlertResponse(BaseModel):
    id: int
    title: str
    description: str
    type: str
    severity: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_read: bool = False
    distance_km: Optional[float] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AlertReadResponse(BaseModel):
    alert_id: int
    farmer_id: int
    read_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SeasonalAdvisoryResponse(BaseModel):
    season: str
    title: str
    advisories: List[str]
