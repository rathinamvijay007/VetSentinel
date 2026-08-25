from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ClinicalRecordInput(BaseModel):
    clinical_record_id: str = Field(..., min_length=1, description="Unique external clinical record identifier")
    animal_id: str = Field(..., min_length=1, description="Animal identifier")
    farm_id: str = Field(..., min_length=1, description="Farm identifier")
    disease: str = Field(..., min_length=1, description="Clinical disease name")
    symptoms: Optional[List[str]] = Field(default_factory=list, description="Observed clinical symptoms")
    diagnosis: str = Field(..., description="Diagnosis status: suspected, confirmed, negative")
    latitude: Optional[float] = Field(None, ge=-90.0, le=90.0, description="Geographic latitude")
    longitude: Optional[float] = Field(None, ge=-180.0, le=180.0, description="Geographic longitude")
    district: str = Field(..., min_length=1, description="Administrative district")
    reported_at: datetime = Field(..., description="Clinical case report timestamp")

    @field_validator("diagnosis")
    @classmethod
    def validate_diagnosis(cls, v: str) -> str:
        allowed = {"SUSPECTED", "CONFIRMED", "NEGATIVE"}
        val = v.strip().upper()
        if val not in allowed:
            raise ValueError(f"Diagnosis must be one of: {', '.join(sorted(allowed))}")
        return val


class ClinicalSyncBatchRequest(BaseModel):
    source: str = Field("clinical-system", description="Source system identifier")
    records: List[ClinicalRecordInput] = Field(..., min_length=1, description="Batch of clinical records")


class SyncRecordError(BaseModel):
    clinical_record_id: str
    reason: str


class ClinicalSyncBatchResponse(BaseModel):
    sync_id: str
    status: str  # SUCCESS, PARTIAL, FAILED
    received: int = 0
    created: int = 0
    duplicates: int = 0
    failed: int = 0
    errors: List[SyncRecordError] = Field(default_factory=list)


class SingleRecordSyncResponse(BaseModel):
    status: str  # "created" or "duplicate"
    clinical_record_id: str


class SyncStatusResponse(BaseModel):
    last_sync_at: Optional[datetime] = None
    last_sync_status: Optional[str] = None
    records_received: int = 0
    records_created: int = 0
    duplicates: int = 0
    failed: int = 0


class SyncHistoryItem(BaseModel):
    sync_id: str
    source: str
    started_at: datetime
    completed_at: Optional[datetime] = None
    status: str
    records_received: int = 0
    records_created: int = 0
    duplicates: int = 0
    failed: int = 0

    model_config = ConfigDict(from_attributes=True)


class SyncHistoryResponse(BaseModel):
    items: List[SyncHistoryItem]
    page: int = 1
    page_size: int = 10
    total: int = 0
    total_pages: int = 1
