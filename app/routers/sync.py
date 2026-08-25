from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.sync import (
    ClinicalRecordInput,
    ClinicalSyncBatchRequest,
    ClinicalSyncBatchResponse,
    SingleRecordSyncResponse,
    SyncStatusResponse,
    SyncHistoryResponse,
)
from app.services.sync_service import (
    ingest_clinical_batch,
    ingest_single_clinical_record,
    get_sync_status,
    get_sync_history,
    ingest_mock_clinical_data,
)
from app.utils.dependencies import get_db

router = APIRouter(prefix="/api/government/sync", tags=["Government Data Sync"])


@router.post("/clinical", response_model=ClinicalSyncBatchResponse, status_code=status.HTTP_200_OK)
async def sync_clinical_batch(
    batch: ClinicalSyncBatchRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Ingest a batch of clinical disease records from external Clinical systems.
    Provides automated deduplication, normalization, partial batch error handling, and transaction safety.
    """
    return await ingest_clinical_batch(db=db, batch=batch)


@router.post("/clinical/record", response_model=SingleRecordSyncResponse, status_code=status.HTTP_200_OK)
async def sync_single_clinical_record(
    record: ClinicalRecordInput,
    db: AsyncSession = Depends(get_db),
):
    """
    Idempotently ingest a single clinical case record into the Government surveillance repository.
    """
    return await ingest_single_clinical_record(db=db, record=record)


@router.get("/status", response_model=SyncStatusResponse)
async def get_latest_sync_status(
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve the operational audit status of the most recent clinical synchronization operation.
    """
    return await get_sync_status(db=db)


@router.get("/history", response_model=SyncHistoryResponse)
async def get_sync_audit_history(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=50, description="Items per page"),
    db: AsyncSession = Depends(get_db),
):
    """
    Retrieve paginated historical audit log of clinical data ingestion batches.
    """
    return await get_sync_history(db=db, page=page, page_size=page_size)


@router.post("/mock-clinical", response_model=ClinicalSyncBatchResponse, status_code=status.HTTP_200_OK)
async def trigger_mock_clinical_sync(
    batch_size: int = Query(3, ge=1, le=20, description="Number of mock records to ingest (Development Only)"),
    db: AsyncSession = Depends(get_db),
):
    """
    [DEVELOPMENT ONLY] Generates and synchronizes deterministic mock clinical records for testing the ingestion pipeline.
    """
    return await ingest_mock_clinical_data(db=db, batch_size=batch_size)
