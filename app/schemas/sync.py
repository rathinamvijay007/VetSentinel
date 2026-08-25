from datetime import datetime
from enum import Enum
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class SyncStatusEnum(str, Enum):
    PENDING = "PENDING"
    SYNCING = "SYNCING"
    SYNCED = "SYNCED"
    FAILED = "FAILED"


# ==============================================================================
# NADRS REPORT SCHEMAS
# ==============================================================================
class NADRSReportResponse(BaseModel):
    report_id: str = Field(..., example="NADRS-OUTBREAK-2026-LSD-001")
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    disease: str = Field(..., example="Lumpy Skin Disease")
    species: str = Field(default="CATTLE", example="CATTLE")
    status: str = Field(..., example="ACTIVE")
    risk: str = Field(..., example="HIGH")
    district: str = Field(..., example="Ramanagara")
    taluk: Optional[str] = Field(None, example="Channapatna")
    village: Optional[str] = Field(None, example="Honganoor")
    affected_farms: int = Field(..., example=8)
    affected_animals: int = Field(..., example=12)
    confirmed_cases: int = Field(..., example=9)
    suspected_cases: int = Field(..., example=3)
    first_detected_at: datetime
    last_detected_at: datetime
    latitude: float = Field(..., example=12.6114)
    longitude: float = Field(..., example=77.2065)
    containment_status: Optional[str] = Field(None, example="ACTIVE")
    generated_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(from_attributes=True)


# ==============================================================================
# SYNC STATUS & HISTORY SCHEMAS
# ==============================================================================
class SyncRecordResponse(BaseModel):
    id: int
    record_id: str = Field(..., example="SYNC-001")
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    report_id: str = Field(..., example="NADRS-OUTBREAK-2026-LSD-001")
    destination: str = Field(default="MOCK_NADRS", example="MOCK_NADRS")
    status: str = Field(..., example="SYNCED")
    attempts: int = Field(default=1, example=1)
    last_attempt_at: datetime
    synced_at: Optional[datetime] = None
    reference_id: Optional[str] = Field(None, example="MOCK-NADRS-001")
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SyncHistoryResponse(BaseModel):
    items: List[SyncRecordResponse] = Field(default_factory=list)
    page: int = Field(..., example=1)
    page_size: int = Field(..., example=20)
    total: int = Field(..., example=1)
    total_pages: int = Field(..., example=1)


# ==============================================================================
# BULK SYNC SCHEMAS
# ==============================================================================
class BulkSyncRequest(BaseModel):
    outbreak_ids: List[str] = Field(..., min_length=1, example=["OUTBREAK-2026-LSD-001", "OUTBREAK-2026-FMD-002"])


class BulkSyncItemResult(BaseModel):
    outbreak_id: str = Field(..., example="OUTBREAK-2026-LSD-001")
    status: str = Field(..., example="SYNCED")
    reference_id: Optional[str] = Field(None, example="MOCK-NADRS-001")
    error_message: Optional[str] = None


class BulkSyncResponse(BaseModel):
    total: int = Field(..., example=2)
    synced: int = Field(..., example=2)
    failed: int = Field(..., example=0)
    results: List[BulkSyncItemResult] = Field(default_factory=list)
