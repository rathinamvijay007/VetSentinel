"""
M11 Government Data Sync Service Layer
--------------------------------------
Handles clinical case record ingestion, deduplication, idempotency checking,
transaction safety, partial-batch error resilience, and synchronization auditing.
"""

import json
import math
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.sync import SyncRecord, ClinicalRecord
from app.models.case import Case
from app.schemas.sync import (
    ClinicalRecordInput,
    ClinicalSyncBatchRequest,
    SyncRecordError,
    ClinicalSyncBatchResponse,
    SingleRecordSyncResponse,
    SyncStatusResponse,
    SyncHistoryItem,
    SyncHistoryResponse,
)
from app.services.clinical_mapper import ClinicalMapper
from app.services.clinical_data_source import MockClinicalSource


async def ingest_clinical_batch(
    db: AsyncSession,
    batch: ClinicalSyncBatchRequest,
) -> ClinicalSyncBatchResponse:
    """
    Ingests a batch of clinical records with deduplication, partial success handling,
    and audit tracking.
    """
    now = datetime.now(timezone.utc)
    
    # 1. Generate unique Sync ID
    count_res = await db.execute(select(func.count(SyncRecord.id)))
    sync_count = count_res.scalar() or 0
    sync_id = f"SYNC-{sync_count + 1:03d}"

    sync_entry = SyncRecord(
        id=sync_id,
        source=batch.source or "clinical-system",
        status="PROCESSING",
        records_received=len(batch.records),
        started_at=now,
    )
    db.add(sync_entry)
    await db.flush()

    created_count = 0
    duplicate_count = 0
    failed_count = 0
    errors: List[SyncRecordError] = []

    # 2. Fetch existing clinical_record_ids in batch to deduplicate efficiently
    candidate_ids = [r.clinical_record_id.strip() for r in batch.records]
    existing_res = await db.execute(
        select(ClinicalRecord.clinical_record_id).where(ClinicalRecord.clinical_record_id.in_(candidate_ids))
    )
    existing_ids = set(existing_res.scalars().all())

    # 3. Process each record independently for partial failure resilience
    for rec in batch.records:
        rec_id = rec.clinical_record_id.strip()

        # Deduplication check
        if rec_id in existing_ids:
            duplicate_count += 1
            continue

        try:
            mapped_data = ClinicalMapper.map_to_internal_dict(rec)

            clinical_entry = ClinicalRecord(
                clinical_record_id=mapped_data["clinical_record_id"],
                sync_id=sync_id,
                animal_id=mapped_data["animal_id"],
                farm_id=mapped_data["farm_id"],
                disease=mapped_data["disease"],
                symptoms=mapped_data["symptoms"],
                diagnosis=mapped_data["diagnosis"],
                latitude=mapped_data["latitude"],
                longitude=mapped_data["longitude"],
                district=mapped_data["district"],
                reported_at=mapped_data["reported_at"],
                created_at=now,
            )
            db.add(clinical_entry)
            existing_ids.add(rec_id)
            created_count += 1

        except Exception as ex:
            failed_count += 1
            errors.append(SyncRecordError(clinical_record_id=rec_id, reason=str(ex)))

    # 4. Finalize sync status
    if failed_count == 0:
        final_status = "SUCCESS"
    elif created_count > 0 or duplicate_count > 0:
        final_status = "PARTIAL"
    else:
        final_status = "FAILED"

    sync_entry.status = final_status
    sync_entry.records_created = created_count
    sync_entry.duplicates = duplicate_count
    sync_entry.failed = failed_count
    sync_entry.errors_json = json.dumps([{"clinical_record_id": e.clinical_record_id, "reason": e.reason} for e in errors]) if errors else None
    sync_entry.completed_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(sync_entry)

    return ClinicalSyncBatchResponse(
        sync_id=sync_entry.id,
        status=final_status,
        received=len(batch.records),
        created=created_count,
        duplicates=duplicate_count,
        failed=failed_count,
        errors=errors,
    )


async def ingest_single_clinical_record(
    db: AsyncSession,
    record: ClinicalRecordInput,
) -> SingleRecordSyncResponse:
    """
    Ingests a single clinical record idempotently.
    """
    rec_id = record.clinical_record_id.strip()

    # Check existence for deduplication
    existing_res = await db.execute(
        select(ClinicalRecord).where(ClinicalRecord.clinical_record_id == rec_id)
    )
    if existing_res.scalar_one_or_none():
        return SingleRecordSyncResponse(status="duplicate", clinical_record_id=rec_id)

    mapped_data = ClinicalMapper.map_to_internal_dict(record)
    clinical_entry = ClinicalRecord(
        clinical_record_id=mapped_data["clinical_record_id"],
        animal_id=mapped_data["animal_id"],
        farm_id=mapped_data["farm_id"],
        disease=mapped_data["disease"],
        symptoms=mapped_data["symptoms"],
        diagnosis=mapped_data["diagnosis"],
        latitude=mapped_data["latitude"],
        longitude=mapped_data["longitude"],
        district=mapped_data["district"],
        reported_at=mapped_data["reported_at"],
        created_at=datetime.now(timezone.utc),
    )
    db.add(clinical_entry)
    await db.commit()

    return SingleRecordSyncResponse(status="created", clinical_record_id=rec_id)


async def get_sync_status(db: AsyncSession) -> SyncStatusResponse:
    """
    Retrieves latest synchronization audit state.
    """
    query = select(SyncRecord).order_by(SyncRecord.started_at.desc()).limit(1)
    res = await db.execute(query)
    latest = res.scalar_one_or_none()

    if not latest:
        return SyncStatusResponse()

    return SyncStatusResponse(
        last_sync_at=latest.completed_at or latest.started_at,
        last_sync_status=latest.status,
        records_received=latest.records_received,
        records_created=latest.records_created,
        duplicates=latest.duplicates,
        failed=latest.failed,
    )


async def get_sync_history(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 10,
) -> SyncHistoryResponse:
    """
    Paginated audit log of all synchronization batches.
    """
    query = select(SyncRecord)

    count_res = await db.execute(select(func.count(SyncRecord.id)))
    total = count_res.scalar() or 0

    total_pages = math.ceil(total / page_size) if total > 0 else 1
    offset = (page - 1) * page_size
    query = query.order_by(SyncRecord.started_at.desc()).offset(offset).limit(page_size)

    res = await db.execute(query)
    records = res.scalars().all()

    items = [
        SyncHistoryItem(
            sync_id=r.id,
            source=r.source,
            started_at=r.started_at,
            completed_at=r.completed_at,
            status=r.status,
            records_received=r.records_received,
            records_created=r.records_created,
            duplicates=r.duplicates,
            failed=r.failed,
        )
        for r in records
    ]

    return SyncHistoryResponse(
        items=items,
        page=page,
        page_size=page_size,
        total=total,
        total_pages=total_pages,
    )


async def ingest_mock_clinical_data(
    db: AsyncSession,
    batch_size: int = 5,
) -> ClinicalSyncBatchResponse:
    """
    Development-only helper to generate and ingest mock clinical disease records.
    """
    source = MockClinicalSource()
    records = await source.fetch_records(batch_size=batch_size)
    batch_req = ClinicalSyncBatchRequest(source="mock-clinical", records=records)
    return await ingest_clinical_batch(db=db, batch=batch_req)
