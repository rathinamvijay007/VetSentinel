from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class AnimalCreate(BaseModel):
    name: str = Field(..., min_length=1, description="Name or identifier of the animal")
    species: str = Field(..., min_length=1, description="Species e.g. Cow, Buffalo, Goat, Sheep")
    breed: Optional[str] = Field(None, description="Breed of the animal")
    age: Optional[int] = Field(None, ge=0, description="Age (must not be negative)")
    gender: Optional[str] = Field(None, description="Gender e.g. Male, Female")
    tag_number: Optional[str] = Field(None, description="Optional tag number")
    health_status: str = Field("HEALTHY", description="Health status, defaults to HEALTHY")


class AnimalUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, description="Name or identifier of the animal")
    species: Optional[str] = Field(None, min_length=1, description="Species e.g. Cow, Buffalo, Goat, Sheep")
    breed: Optional[str] = Field(None, description="Breed of the animal")
    age: Optional[int] = Field(None, ge=0, description="Age (must not be negative)")
    gender: Optional[str] = Field(None, description="Gender e.g. Male, Female")
    tag_number: Optional[str] = Field(None, description="Tag number")
    health_status: Optional[str] = Field(None, description="Health status e.g. HEALTHY, SICK")


class AnimalResponse(BaseModel):
    id: int
    farmer_id: int
    name: str
    species: str
    breed: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    tag_number: Optional[str] = None
    health_status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
