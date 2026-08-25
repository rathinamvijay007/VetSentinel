from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class VaccinationCreate(BaseModel):
    vaccine_name: str = Field(..., min_length=1, description="Name of the vaccine e.g. FMD, Anthrax, Blackquarter")
    vaccination_date: date = Field(..., description="Date the vaccine was administered")
    next_due_date: Optional[date] = Field(None, description="Next due date for booster/annual vaccination")


class VaccinationResponse(BaseModel):
    id: int
    animal_id: int
    vaccine_name: str
    vaccination_date: date
    next_due_date: Optional[date] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VaccinationReminderResponse(BaseModel):
    animal_id: int
    animal_name: str
    vaccine_name: str
    next_due_date: date
    days_remaining: int
