from datetime import datetime
from enum import Enum
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.outbreak import OutbreakCenter


class ContainmentStrategyEnum(str, Enum):
    RING_CONTAINMENT = "RING_CONTAINMENT"
    VACCINATION = "VACCINATION"
    MOVEMENT_RESTRICTION = "MOVEMENT_RESTRICTION"
    SURVEILLANCE = "SURVEILLANCE"
    COMBINED = "COMBINED"


class ContainmentPriorityEnum(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class ContainmentStatusEnum(str, Enum):
    PLANNED = "PLANNED"
    ACTIVE = "ACTIVE"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class VaccinationStatusEnum(str, Enum):
    PLANNED = "PLANNED"
    SCHEDULED = "SCHEDULED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class ResourceTypeEnum(str, Enum):
    VACCINE = "VACCINE"
    VETERINARIAN = "VETERINARIAN"
    FIELD_WORKER = "FIELD_WORKER"
    VEHICLE = "VEHICLE"
    MEDICAL_SUPPLIES = "MEDICAL_SUPPLIES"
    SURVEILLANCE_TEAM = "SURVEILLANCE_TEAM"


class ResourceStatusEnum(str, Enum):
    REQUESTED = "REQUESTED"
    ALLOCATED = "ALLOCATED"
    IN_TRANSIT = "IN_TRANSIT"
    DELIVERED = "DELIVERED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


# ==============================================================================
# VACCINATION SCHEMAS
# ==============================================================================
class VaccinationPlanCreate(BaseModel):
    vaccine_name: str = Field(..., min_length=1, example="LSD Vaccine")
    target_radius_km: float = Field(default=5.0, gt=0, le=100.0, example=5.0)
    target_population: int = Field(..., ge=0, example=250)
    priority: ContainmentPriorityEnum = Field(default=ContainmentPriorityEnum.HIGH, example="HIGH")
    planned_date: Optional[datetime] = Field(None, example="2026-08-30T00:00:00Z")


class VaccinationPlanStatusUpdate(BaseModel):
    status: VaccinationStatusEnum = Field(..., example="SCHEDULED")


class VaccinationPlanResponse(BaseModel):
    id: int
    vaccination_plan_id: str = Field(..., example="VP-001")
    plan_id: str = Field(..., example="CP-001")
    vaccine_name: str = Field(..., example="LSD Vaccine")
    target_radius_km: float = Field(..., example=5.0)
    target_population: int = Field(..., example=250)
    priority: str = Field(..., example="HIGH")
    planned_date: Optional[datetime] = None
    status: str = Field(..., example="PLANNED")
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# RESOURCE SCHEMAS
# ==============================================================================
class ResourceAllocationCreate(BaseModel):
    resource_type: ResourceTypeEnum = Field(..., example="VETERINARIAN")
    quantity_required: int = Field(..., ge=1, example=3)
    quantity_allocated: int = Field(default=0, ge=0, example=2)
    district: Optional[str] = Field(None, example="Ramanagara")
    priority: ContainmentPriorityEnum = Field(default=ContainmentPriorityEnum.HIGH, example="HIGH")


class ResourceAllocationStatusUpdate(BaseModel):
    status: ResourceStatusEnum = Field(..., example="ALLOCATED")


class ResourceAllocationResponse(BaseModel):
    id: int
    resource_id: str = Field(..., example="RES-001")
    plan_id: str = Field(..., example="CP-001")
    resource_type: str = Field(..., example="VETERINARIAN")
    quantity_required: int = Field(..., example=3)
    quantity_allocated: int = Field(..., example=2)
    remaining_quantity: int = Field(..., example=1)
    district: Optional[str] = Field(None, example="Ramanagara")
    priority: str = Field(..., example="HIGH")
    status: str = Field(..., example="REQUESTED")
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# CONTAINMENT PLAN SCHEMAS
# ==============================================================================
class ContainmentPlanCreate(BaseModel):
    outbreak_id: str = Field(..., min_length=1, example="OUTBREAK-2026-LSD-001")
    plan_name: str = Field(..., min_length=1, example="Ramanagara LSD Containment Plan")
    strategy: ContainmentStrategyEnum = Field(default=ContainmentStrategyEnum.RING_CONTAINMENT, example="RING_CONTAINMENT")
    radius_km: float = Field(default=5.0, gt=0, le=100.0, example=5.0)
    priority: ContainmentPriorityEnum = Field(default=ContainmentPriorityEnum.HIGH, example="HIGH")
    notes: Optional[str] = Field(None, example="Immediate field intervention required")


class ContainmentPlanStatusUpdate(BaseModel):
    status: ContainmentStatusEnum = Field(..., example="ACTIVE")


class ContainmentPlanResponse(BaseModel):
    id: int
    plan_id: str = Field(..., example="CP-001")
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    plan_name: str = Field(..., example="Ramanagara LSD Containment Plan")
    strategy: str = Field(..., example="RING_CONTAINMENT")
    radius_km: float = Field(..., example=5.0)
    priority: str = Field(..., example="HIGH")
    status: str = Field(..., example="PLANNED")
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    resources: List[ResourceAllocationResponse] = Field(default_factory=list)
    vaccination_plan: List[VaccinationPlanResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class ContainmentPlanListResponse(BaseModel):
    items: List[ContainmentPlanResponse]
    page: int = Field(..., example=1)
    page_size: int = Field(..., example=20)
    total: int = Field(..., example=1)
    total_pages: int = Field(..., example=1)


class AffectedCaseItem(BaseModel):
    case_id: str = Field(..., example="CASE-0001")
    latitude: float = Field(..., example=12.6052)
    longitude: float = Field(..., example=77.2012)
    distance_km: float = Field(..., example=1.2)
    status: str = Field(..., example="CONFIRMED")
    severity: str = Field(..., example="HIGH")


class AffectedAreaResponse(BaseModel):
    plan_id: str = Field(..., example="CP-001")
    center: OutbreakCenter
    radius_km: float = Field(..., example=5.0)
    estimated_area_km2: float = Field(..., example=78.54)
    affected_cases: int = Field(..., example=12)
    affected_farms: int = Field(..., example=7)
    cases: List[AffectedCaseItem] = Field(default_factory=list)


class ContainmentSummaryVaccination(BaseModel):
    target_population: int = Field(..., example=250)
    status: str = Field(..., example="SCHEDULED")


class ContainmentSummaryResources(BaseModel):
    required: int = Field(..., example=10)
    allocated: int = Field(..., example=7)
    remaining: int = Field(..., example=3)


class ContainmentSummaryResponse(BaseModel):
    plan_id: str = Field(..., example="CP-001")
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    status: str = Field(..., example="ACTIVE")
    priority: str = Field(..., example="HIGH")
    affected_cases: int = Field(..., example=12)
    affected_farms: int = Field(..., example=7)
    radius_km: float = Field(..., example=5.0)
    vaccination: Optional[ContainmentSummaryVaccination] = None
    resources: ContainmentSummaryResources
