from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional, List
from sqlalchemy import String, Integer, Text, Float, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.animal import Animal
    from app.models.ai_assessment import AIAssessment
    from app.models.appointment import Appointment
    from app.models.case_event import CaseEvent


class Case(Base):
    __tablename__ = "cases"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    farmer_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    animal_id: Mapped[int] = mapped_column(ForeignKey("animals.id", ondelete="CASCADE"), nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True, default=None)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True, default=None)
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="OPEN", server_default="OPEN")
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

    farmer: Mapped["User"] = relationship("User", back_populates="cases")
    animal: Mapped["Animal"] = relationship("Animal", back_populates="cases")
    symptoms: Mapped[List["CaseSymptom"]] = relationship("CaseSymptom", back_populates="case", cascade="all, delete-orphan", lazy="selectin")
    images: Mapped[List["CaseImage"]] = relationship("CaseImage", back_populates="case", cascade="all, delete-orphan", lazy="selectin")
    ai_assessments: Mapped[List["AIAssessment"]] = relationship("AIAssessment", back_populates="case", cascade="all, delete-orphan", lazy="selectin")
    appointments: Mapped[List["Appointment"]] = relationship("Appointment", back_populates="case", cascade="all, delete-orphan", lazy="selectin")
    events: Mapped[List["CaseEvent"]] = relationship("CaseEvent", back_populates="case", cascade="all, delete-orphan", lazy="selectin")


class CaseSymptom(Base):
    __tablename__ = "case_symptoms"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id", ondelete="CASCADE"), nullable=False, index=True)
    symptom: Mapped[str] = mapped_column(String(255), nullable=False)

    case: Mapped["Case"] = relationship("Case", back_populates="symptoms")


class CaseImage(Base):
    __tablename__ = "case_images"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    case_id: Mapped[int] = mapped_column(ForeignKey("cases.id", ondelete="CASCADE"), nullable=False, index=True)
    image_url: Mapped[str] = mapped_column(String(1024), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    case: Mapped["Case"] = relationship("Case", back_populates="images")
