from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class SyncRecord(Base):
    __tablename__ = "sync_records"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)  # e.g., SYNC-001
    source: Mapped[str] = mapped_column(String(100), nullable=False, default="clinical-system")
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="SUCCESS")  # SUCCESS, PARTIAL, FAILED
    records_received: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    records_created: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    duplicates: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    failed: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    errors_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    clinical_records: Mapped[List["ClinicalRecord"]] = relationship(
        "ClinicalRecord",
        back_populates="sync_record",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class ClinicalRecord(Base):
    __tablename__ = "clinical_records"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    clinical_record_id: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    sync_id: Mapped[Optional[str]] = mapped_column(ForeignKey("sync_records.id", ondelete="SET NULL"), nullable=True, index=True)
    animal_id: Mapped[str] = mapped_column(String(100), nullable=False)
    farm_id: Mapped[str] = mapped_column(String(100), nullable=False)
    disease: Mapped[str] = mapped_column(String(255), nullable=False)
    symptoms: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    diagnosis: Mapped[str] = mapped_column(String(50), nullable=False)  # SUSPECTED, CONFIRMED, NEGATIVE
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    district: Mapped[str] = mapped_column(String(255), nullable=False)
    reported_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    sync_record: Mapped[Optional["SyncRecord"]] = relationship("SyncRecord", back_populates="clinical_records")
