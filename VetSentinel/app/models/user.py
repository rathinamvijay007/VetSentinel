from datetime import datetime, timezone
from typing import TYPE_CHECKING, List
from sqlalchemy import String, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.animal import Animal
    from app.models.case import Case
    from app.models.appointment import Appointment
    from app.models.alert import AlertRead


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    phone: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    email: Mapped[str | None] = mapped_column(String, unique=True, nullable=True, default=None)
    password_hash: Mapped[str] = mapped_column(String, nullable=False)
    role: Mapped[str] = mapped_column(String, nullable=False, default="FARMER", server_default="FARMER")
    language: Mapped[str] = mapped_column(String, nullable=False, default="en", server_default="en")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    animals: Mapped[List["Animal"]] = relationship("Animal", back_populates="farmer", cascade="all, delete-orphan")
    cases: Mapped[List["Case"]] = relationship("Case", back_populates="farmer", cascade="all, delete-orphan")
    appointments: Mapped[List["Appointment"]] = relationship("Appointment", back_populates="farmer", cascade="all, delete-orphan")
    alert_reads: Mapped[List["AlertRead"]] = relationship("AlertRead", back_populates="farmer", cascade="all, delete-orphan")
