from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class AppointmentCreate(BaseModel):
    case_id: int = Field(..., description="ID of the case requiring an appointment")
    vet_id: int = Field(..., description="ID of the veterinarian")
    appointment_date: datetime = Field(..., description="Date and time of the appointment")


class AppointmentUpdate(BaseModel):
    status: Optional[str] = Field(None, description="Updated status e.g. CANCELLED")


class AppointmentResponse(BaseModel):
    id: int
    case_id: int
    farmer_id: int
    vet_id: int
    appointment_date: datetime
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CaseTimelineEvent(BaseModel):
    event: str
    description: str
    timestamp: datetime


class CaseTrackingResponse(BaseModel):
    case_id: int
    status: str
    ai_completed: bool
    appointment_booked: bool
    vet_assigned: bool
    next_action: str
