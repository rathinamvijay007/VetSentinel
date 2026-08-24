from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional, List
from sqlalchemy import String, Integer, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.case import Case
    from app.models.vaccination import Vaccination


class Animal(Base):
    __tablename__ = "animals"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    farmer_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    species: Mapped[str] = mapped_column(String, nullable=False)
    breed: Mapped[Optional[str]] = mapped_column(String, nullable=True, default=None)
    age: Mapped[Optional[int]] = mapped_column(Integer, nullable=True, default=None)
    gender: Mapped[Optional[str]] = mapped_column(String, nullable=True, default=None)
    tag_number: Mapped[Optional[str]] = mapped_column(String, nullable=True, default=None)
    health_status: Mapped[str] = mapped_column(String, nullable=False, default="HEALTHY", server_default="HEALTHY")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        server_default=func.now(),
    )

    farmer: Mapped["User"] = relationship("User", back_populates="animals")
    cases: Mapped[List["Case"]] = relationship("Case", back_populates="animal", cascade="all, delete-orphan")
    vaccinations: Mapped[List["Vaccination"]] = relationship("Vaccination", back_populates="animal", cascade="all, delete-orphan")
