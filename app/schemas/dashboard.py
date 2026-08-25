from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


# ==============================================================================
# M10.1 COMMAND CENTER OVERVIEW SCHEMAS
# ==============================================================================
class DashboardOverviewOutbreaks(BaseModel):
    total: int = Field(default=0, example=2)
    active: int = Field(default=0, example=2)
    high_risk: int = Field(default=0, example=1)
    critical: int = Field(default=0, example=0)
    monitoring: int = Field(default=0, example=0)
    controlled: int = Field(default=0, example=0)


class DashboardOverviewCases(BaseModel):
    total: int = Field(default=0, example=26)
    confirmed: int = Field(default=0, example=18)
    suspected: int = Field(default=0, example=8)


class DashboardOverviewGeography(BaseModel):
    affected_districts: int = Field(default=0, example=3)
    affected_farms: int = Field(default=0, example=12)


class DashboardOverviewContainment(BaseModel):
    total_plans: int = Field(default=0, example=2)
    active_plans: int = Field(default=0, example=1)
    completed_plans: int = Field(default=0, example=0)


class DashboardOverviewVaccination(BaseModel):
    planned: int = Field(default=0, example=1)
    in_progress: int = Field(default=0, example=0)
    completed: int = Field(default=0, example=0)
    target_population: int = Field(default=0, example=250)


class DashboardOverviewResources(BaseModel):
    required: int = Field(default=0, example=10)
    allocated: int = Field(default=0, example=7)
    shortage: int = Field(default=0, example=3)


class DashboardOverviewResponse(BaseModel):
    generated_at: datetime = Field(default_factory=datetime.utcnow)
    outbreaks: DashboardOverviewOutbreaks
    cases: DashboardOverviewCases
    geography: DashboardOverviewGeography
    containment: DashboardOverviewContainment
    vaccination: DashboardOverviewVaccination
    resources: DashboardOverviewResources


# ==============================================================================
# M10.2 ACTIVE OUTBREAK SUMMARY SCHEMAS
# ==============================================================================
class DashboardActiveOutbreakItem(BaseModel):
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    disease: str = Field(..., example="Lumpy Skin Disease")
    status: str = Field(..., example="ACTIVE")
    risk: str = Field(..., example="HIGH")
    affected_farms: int = Field(..., example=8)
    confirmed_cases: int = Field(..., example=9)
    district: Optional[str] = Field(None, example="Ramanagara")
    latitude: float = Field(..., example=12.6114)
    longitude: float = Field(..., example=77.2065)
    active_containment_plan: Optional[str] = Field(None, example="CP-001")
    priority: str = Field(..., example="HIGH")


class DashboardOutbreaksResponse(BaseModel):
    outbreaks: List[DashboardActiveOutbreakItem] = Field(default_factory=list)


# ==============================================================================
# M10.3 PRIORITY ALERTS SCHEMAS
# ==============================================================================
class DashboardAlertItem(BaseModel):
    alert_id: str = Field(..., example="ALT-001")
    type: str = Field(..., example="HIGH_RISK_OUTBREAK")
    severity: str = Field(..., example="HIGH")
    title: str = Field(..., example="High-risk outbreak detected")
    message: str = Field(..., example="Immediate Government intervention required")
    outbreak_id: Optional[str] = Field(None, example="OUTBREAK-2026-LSD-001")
    district: Optional[str] = Field(None, example="Ramanagara")
    created_at: datetime = Field(default_factory=datetime.utcnow)


class DashboardAlertsResponse(BaseModel):
    alerts: List[DashboardAlertItem] = Field(default_factory=list)


# ==============================================================================
# M10.4 DISTRICT STATUS SCHEMAS
# ==============================================================================
class DashboardDistrictItem(BaseModel):
    district: str = Field(..., example="Ramanagara")
    total_cases: int = Field(..., example=18)
    active_outbreaks: int = Field(..., example=1)
    high_risk_outbreaks: int = Field(..., example=1)
    affected_farms: int = Field(..., example=7)
    containment_plans: int = Field(..., example=1)
    vaccination_targets: int = Field(..., example=250)
    risk: str = Field(..., example="HIGH")


class DashboardDistrictsResponse(BaseModel):
    districts: List[DashboardDistrictItem] = Field(default_factory=list)


# ==============================================================================
# M10.5 DISEASE SUMMARY SCHEMAS
# ==============================================================================
class DashboardDiseaseItem(BaseModel):
    disease: str = Field(..., example="Lumpy Skin Disease")
    cases: int = Field(..., example=25)
    affected_farms: int = Field(..., example=12)
    active_outbreaks: int = Field(..., example=1)
    high_risk_outbreaks: int = Field(..., example=1)


class DashboardDiseasesResponse(BaseModel):
    diseases: List[DashboardDiseaseItem] = Field(default_factory=list)


# ==============================================================================
# M10.6 INTERVENTION STATUS SCHEMAS
# ==============================================================================
class DashboardInterventionsContainment(BaseModel):
    planned: int = Field(default=0, example=4)
    active: int = Field(default=0, example=3)
    completed: int = Field(default=0, example=2)


class DashboardInterventionsVaccination(BaseModel):
    planned: int = Field(default=0, example=5)
    scheduled: int = Field(default=0, example=3)
    in_progress: int = Field(default=0, example=2)
    completed: int = Field(default=0, example=1)


class DashboardInterventionsResources(BaseModel):
    requested: int = Field(default=0, example=8)
    allocated: int = Field(default=0, example=6)
    in_transit: int = Field(default=0, example=3)
    delivered: int = Field(default=0, example=2)


class DashboardInterventionsResponse(BaseModel):
    containment: DashboardInterventionsContainment
    vaccination: DashboardInterventionsVaccination
    resources: DashboardInterventionsResources
