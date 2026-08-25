from datetime import datetime, date
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CommandCenterOverviewResponse(BaseModel):
    total_outbreaks: int = 0
    active_outbreaks: int = 0
    high_risk_outbreaks: int = 0
    critical_risk_outbreaks: int = 0
    total_cases: int = 0
    confirmed_cases: int = 0
    suspected_cases: int = 0
    affected_farms: int = 0
    affected_animals: int = 0
    active_interventions: int = 0
    completed_interventions: int = 0
    last_updated: datetime


class DiseaseOutbreakSummary(BaseModel):
    disease: str
    outbreak_count: int
    case_count: int


class RiskOutbreakSummary(BaseModel):
    risk: str
    count: int


class StatusOutbreakSummary(BaseModel):
    status: str
    count: int


class DistrictOutbreakSummary(BaseModel):
    district: str
    outbreak_count: int
    case_count: int


class OutbreakSummaryResponse(BaseModel):
    by_disease: List[DiseaseOutbreakSummary]
    by_risk: List[RiskOutbreakSummary]
    by_status: List[StatusOutbreakSummary]
    by_district: List[DistrictOutbreakSummary]


class RecentOutbreakItem(BaseModel):
    outbreak_id: str
    disease: str
    status: str
    risk: str
    district: Optional[str] = None
    affected_farms: int = 0
    affected_animals: int = 0
    confirmed_cases: int = 0
    first_detected_at: Optional[datetime] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class RecentOutbreaksResponse(BaseModel):
    items: List[RecentOutbreakItem]
    page: int = 1
    page_size: int = 10
    total: int = 0
    total_pages: int = 1


class CommandAlertItem(BaseModel):
    alert_id: str
    type: str = "OUTBREAK_RISK"
    severity: str
    title: str
    message: str
    outbreak_id: Optional[str] = None
    district: Optional[str] = None
    created_at: datetime


class InterventionTypeItem(BaseModel):
    type: str
    count: int


class InterventionSummaryResponse(BaseModel):
    total_interventions: int = 0
    active: int = 0
    completed: int = 0
    pending: int = 0
    cancelled: int = 0
    by_type: List[InterventionTypeItem] = Field(default_factory=list)


class DistrictCommandItem(BaseModel):
    district: str
    total_outbreaks: int = 0
    active_outbreaks: int = 0
    high_risk_outbreaks: int = 0
    total_cases: int = 0
    confirmed_cases: int = 0
    affected_farms: int = 0
    affected_animals: int = 0
    active_interventions: int = 0


class DistrictCommandResponse(BaseModel):
    districts: List[DistrictCommandItem]


class DailyTrendItem(BaseModel):
    date: str  # YYYY-MM-DD
    reported_cases: int = 0
    confirmed_cases: int = 0
    outbreaks: int = 0


class CommandTrendsResponse(BaseModel):
    days: int
    data: List[DailyTrendItem]


class CommandMapPoint(BaseModel):
    outbreak_id: str
    disease: str
    risk: str
    status: str
    latitude: float
    longitude: float
    affected_animals: int = 0
    confirmed_cases: int = 0
    district: Optional[str] = None


class CommandCenterMapResponse(BaseModel):
    points: List[CommandMapPoint]
