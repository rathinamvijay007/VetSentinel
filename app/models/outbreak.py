from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional, List
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, Text, Index, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

if TYPE_CHECKING:
    from app.models.case import Case


class Outbreak(Base):
    """
    M8 Outbreak Tracking Model.
    Status: ACTIVE, MONITORING, CONTROLLED, CLOSED
    Risk: LOW, MEDIUM, HIGH, CRITICAL
    """
    __tablename__ = "outbreaks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    outbreak_id: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    disease: Mapped[str] = mapped_column(String(128), index=True, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE", index=True, nullable=False)
    risk: Mapped[str] = mapped_column(String(32), default="HIGH", index=True, nullable=False)
    first_detected_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True
    )
    last_detected_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True
    )
    center_latitude: Mapped[float] = mapped_column(Float, nullable=False)
    center_longitude: Mapped[float] = mapped_column(Float, nullable=False)
    affected_farms: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    affected_animals: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    confirmed_cases: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    suspected_cases: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        server_default=func.now()
    )

    outbreak_cases: Mapped[List["OutbreakCase"]] = relationship(
        "OutbreakCase", back_populates="outbreak", cascade="all, delete-orphan", lazy="selectin"
    )

    __table_args__ = (
        Index("ix_outbreaks_disease_status", "disease", "status"),
    )


class OutbreakCase(Base):
    """
    Outbreak to Cases junction table.
    """
    __tablename__ = "outbreak_cases"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    outbreak_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("outbreaks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    case_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("cases.id", ondelete="CASCADE"), nullable=False, index=True
    )
    added_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now()
    )

    outbreak: Mapped["Outbreak"] = relationship("Outbreak", back_populates="outbreak_cases")
    case: Mapped["Case"] = relationship("Case", lazy="selectin")
