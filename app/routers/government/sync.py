from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.utils.dependencies import get_db
from app.services.sync_service import SyncService
from app.schemas.sync import (
    NADRSReportResponse,
    SyncRecordResponse,
    SyncHistoryResponse,
    BulkSyncRequest,
    BulkSyncResponse,
)

router = APIRouter(
    prefix="/api/government/sync",
    tags=["Government Data Sync"],
)


# ==============================================================================
# STATIC ROUTES FIRST (To prevent path collision with {outbreak_id})
# ==============================================================================
@router.get(
    "/history",
    response_model=SyncHistoryResponse,
    status_code=status.HTTP_200_OK,
    summary="Get Synchronization Audit History",
    description="Retrieves a paginated historical audit log of all transmission attempts to national reporting destinations.",
)
async def get_sync_history(
    status_filter: Optional[str] = Query(
        None,
        alias="status",
        description="Filter by sync status ('PENDING', 'SYNCING', 'SYNCED', 'FAILED')",
    ),
    destination: Optional[str] = Query(
        None,
        description="Filter by destination adapter name ('MOCK_NADRS', etc.)",
    ),
    page: int = Query(
        1,
        ge=1,
        description="Page number (1-indexed, default: 1)",
    ),
    page_size: int = Query(
        20,
        ge=1,
        le=100,
        description="Number of records per page (default: 20, max: 100)",
    ),
    db: AsyncSession = Depends(get_db),
):
    return await SyncService.get_sync_history(
        db=db,
        status_filter=status_filter,
        destination=destination,
        page=page,
        page_size=page_size,
    )


@router.post(
    "/reports/bulk",
    response_model=BulkSyncResponse,
    status_code=status.HTTP_200_OK,
    summary="Bulk Synchronize Multiple Outbreak Reports",
    description="Executes independent synchronization for a list of outbreaks; one failure does not halt processing of other valid records.",
)
async def bulk_sync(
    payload: BulkSyncRequest,
    db: AsyncSession = Depends(get_db),
):
    return await SyncService.bulk_sync_reports(db=db, outbreak_ids=payload.outbreak_ids)


# ==============================================================================
# PARAMETERIZED ROUTES WITH {outbreak_id}
# ==============================================================================
@router.get(
    "/reports/{outbreak_id}/export",
    response_model=Dict[str, Any],
    status_code=status.HTTP_200_OK,
    summary="Export Validated Report as JSON",
    description="Exports the complete validated NADRS report payload as raw JSON for testing, manual audit, or debugging.",
)
async def export_report(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    return await SyncService.export_report_json(db=db, outbreak_id=outbreak_id)


@router.get(
    "/reports/{outbreak_id}/status",
    response_model=SyncRecordResponse,
    status_code=status.HTTP_200_OK,
    summary="Get NADRS Sync Status for Outbreak",
    description="Retrieves the current synchronization state, attempt count, timestamp, and destination reference ID for an outbreak.",
)
async def get_sync_status(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    return await SyncService.get_sync_status(db=db, outbreak_id=outbreak_id)


@router.post(
    "/reports/{outbreak_id}/retry",
    response_model=SyncRecordResponse,
    status_code=status.HTTP_200_OK,
    summary="Retry Failed NADRS Synchronization",
    description="Retries transmission specifically for sync records with FAILED status, incrementing attempt counter.",
)
async def retry_sync(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    return await SyncService.retry_failed_sync(db=db, outbreak_id=outbreak_id)


@router.get(
    "/reports/{outbreak_id}",
    response_model=NADRSReportResponse,
    status_code=status.HTTP_200_OK,
    summary="Generate NADRS-Compatible Outbreak Report",
    description="Compiles verified outbreak parameters, geography, case counts, and containment status into a standardized NADRS report format.",
)
async def get_report(
    outbreak_id: str,
    db: AsyncSession = Depends(get_db),
):
    return await SyncService.generate_nadrs_report(db=db, outbreak_id=outbreak_id)


@router.post(
    "/reports/{outbreak_id}",
    response_model=SyncRecordResponse,
    status_code=status.HTTP_200_OK,
    summary="Synchronize Outbreak Report to NADRS Destination",
    description="Validates and transmits outbreak report data through the configured NADRS integration adapter (idempotent; returns existing status if already SYNCED).",
)
async def sync_report(
    outbreak_id: str,
    simulate_failure: bool = Query(
        False,
        description="For testing/staging: simulate external destination outage failure",
    ),
    db: AsyncSession = Depends(get_db),
):
    return await SyncService.sync_outbreak_report(
        db=db,
        outbreak_id=outbreak_id,
        simulate_failure=simulate_failure,
    )
