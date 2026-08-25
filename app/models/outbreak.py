from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional, List
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.case import Case


class Outbreak(Base):
    __tablename__ = "outbreaks"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    disease: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="ACTIVE", server_default="ACTIVE", index=True)
    risk: Mapped[str] = mapped_column(String(50), nullable=False, default="HIGH", server_default="HIGH", index=True)
    first_detected_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_detected_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    center_latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    center_longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    affected_farms: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    affected_animals: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    confirmed_cases: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    suspected_cases: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    outbreak_cases: Mapped[List["OutbreakCase"]] = relationship(
        "OutbreakCase",
        back_populates="outbreak",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class OutbreakCase(Base):
    __tablename__ = "outbreak_cases"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    outbreak_id: Mapped[str] = mapped_column(ForeignKey("outbreaks.id", ondelete="CASCADE"), nullable=False, index=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id", ondelete="CASCADE"), nullable=False, index=True)
    disease: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    status: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, default="CONFIRMED")
    severity: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, default="HIGH")
    species: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    village: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    taluk: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    district: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, index=True)
    reported_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    outbreak: Mapped["Outbreak"] = relationship("Outbreak", back_populates="outbreak_cases")
    case: Mapped["Case"] = relationship("Case", lazy="joined")
