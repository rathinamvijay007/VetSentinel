from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional, List
from sqlalchemy import String, Text, Float, DateTime, ForeignKey, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    type: Mapped[str] = mapped_column(String(100), nullable=False)  # DISEASE_OUTBREAK, VACCINATION, WEATHER, SEASONAL, GENERAL
    severity: Mapped[str] = mapped_column(String(50), nullable=False, default="MEDIUM", server_default="MEDIUM")
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True, default=None)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True, default=None)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    reads: Mapped[List["AlertRead"]] = relationship("AlertRead", back_populates="alert", cascade="all, delete-orphan")


class AlertRead(Base):
    __tablename__ = "alert_reads"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    alert_id: Mapped[int] = mapped_column(ForeignKey("alerts.id", ondelete="CASCADE"), nullable=False, index=True)
    farmer_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    read_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    alert: Mapped["Alert"] = relationship("Alert", back_populates="reads")
    farmer: Mapped["User"] = relationship("User", back_populates="alert_reads")

    __table_args__ = (
        UniqueConstraint("alert_id", "farmer_id", name="uq_alert_farmer_read"),
    )
