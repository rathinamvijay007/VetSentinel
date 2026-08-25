from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional, List
from sqlalchemy import String, Integer, Float, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.outbreak import Outbreak


class ContainmentPlan(Base):
    __tablename__ = "containment_plans"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)  # e.g., CONT-001
    outbreak_id: Mapped[str] = mapped_column(ForeignKey("outbreaks.id", ondelete="CASCADE"), nullable=False, index=True)
    radius_km: Mapped[float] = mapped_column(Float, nullable=False)
    farms_inside: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    animals_inside: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    vaccinated_animals: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    unvaccinated_animals: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    vaccines_required: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    veterinary_teams_required: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    mobile_units_required: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="DRAFT", server_default="DRAFT", index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )
    approved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    outbreak: Mapped["Outbreak"] = relationship("Outbreak", lazy="joined")
    farms: Mapped[List["ContainmentFarm"]] = relationship(
        "ContainmentFarm",
        back_populates="containment_plan",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class ContainmentFarm(Base):
    __tablename__ = "containment_farms"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    containment_id: Mapped[str] = mapped_column(ForeignKey("containment_plans.id", ondelete="CASCADE"), nullable=False, index=True)
    farm_id: Mapped[str] = mapped_column(String(100), nullable=False)
    owner_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    village: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    taluk: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    district: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    distance_from_outbreak_km: Mapped[float] = mapped_column(Float, nullable=False)
    animal_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    vaccinated_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")
    unvaccinated_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0, server_default="0")

    containment_plan: Mapped["ContainmentPlan"] = relationship("ContainmentPlan", back_populates="farms")
