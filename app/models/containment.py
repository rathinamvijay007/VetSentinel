from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional, List
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, Text, Index, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

if TYPE_CHECKING:
    from app.models.outbreak import Outbreak


class ContainmentPlan(Base):
    """
    M9 Containment & Intervention Plan Model.
    Strategy: RING_CONTAINMENT, VACCINATION, MOVEMENT_RESTRICTION, SURVEILLANCE, COMBINED
    Priority: LOW, MEDIUM, HIGH, CRITICAL
    Status: PLANNED, ACTIVE, IN_PROGRESS, COMPLETED, CANCELLED
    """
    __tablename__ = "containment_plans"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    plan_id: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    outbreak_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("outbreaks.id", ondelete="CASCADE"), nullable=False, index=True
    )
    plan_name: Mapped[str] = mapped_column(String(255), nullable=False)
    strategy: Mapped[str] = mapped_column(String(64), default="RING_CONTAINMENT", nullable=False)
    radius_km: Mapped[float] = mapped_column(Float, default=5.0, nullable=False)
    priority: Mapped[str] = mapped_column(String(32), default="HIGH", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="PLANNED", index=True, nullable=False)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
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

    outbreak: Mapped["Outbreak"] = relationship("Outbreak", lazy="selectin")
    vaccination_plans: Mapped[List["VaccinationPlan"]] = relationship(
        "VaccinationPlan", back_populates="plan", cascade="all, delete-orphan", lazy="selectin"
    )
    resources: Mapped[List["ResourceAllocation"]] = relationship(
        "ResourceAllocation", back_populates="plan", cascade="all, delete-orphan", lazy="selectin"
    )


class VaccinationPlan(Base):
    """
    M9 Government Ring Vaccination Plan.
    Status: PLANNED, SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
    Priority: LOW, MEDIUM, HIGH, CRITICAL
    """
    __tablename__ = "vaccination_plans"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    vaccination_plan_id: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    plan_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("containment_plans.id", ondelete="CASCADE"), nullable=False, index=True
    )
    vaccine_name: Mapped[str] = mapped_column(String(255), nullable=False)
    target_radius_km: Mapped[float] = mapped_column(Float, default=5.0, nullable=False)
    target_population: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    priority: Mapped[str] = mapped_column(String(32), default="HIGH", nullable=False)
    planned_date: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(32), default="PLANNED", index=True, nullable=False)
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

    plan: Mapped["ContainmentPlan"] = relationship("ContainmentPlan", back_populates="vaccination_plans", lazy="selectin")


class ResourceAllocation(Base):
    """
    M9 Government Resource Allocation.
    Resource Type: VACCINE, VETERINARIAN, FIELD_WORKER, VEHICLE, MEDICAL_SUPPLIES, SURVEILLANCE_TEAM
    Status: REQUESTED, ALLOCATED, IN_TRANSIT, DELIVERED, COMPLETED, CANCELLED
    """
    __tablename__ = "resource_allocations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    resource_id: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    plan_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("containment_plans.id", ondelete="CASCADE"), nullable=False, index=True
    )
    resource_type: Mapped[str] = mapped_column(String(64), nullable=False)
    quantity_required: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    quantity_allocated: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    district: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    priority: Mapped[str] = mapped_column(String(32), default="MEDIUM", nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="REQUESTED", index=True, nullable=False)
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

    plan: Mapped["ContainmentPlan"] = relationship("ContainmentPlan", back_populates="resources", lazy="selectin")
