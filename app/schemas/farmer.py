from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class FarmerProfileResponse(BaseModel):
    id: int
    name: str
    phone: str
    email: Optional[str] = None
    role: str
    language: str = "en"
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class FarmerProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, description="Farmer full name")
    phone: Optional[str] = Field(None, min_length=3, description="Farmer phone number")
    email: Optional[str] = Field(None, description="Farmer email address")


class FarmerLanguageUpdate(BaseModel):
    language: str = Field(..., min_length=2, max_length=10, description="Language code e.g. en, ta, hi")
