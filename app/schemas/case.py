from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field


class CaseCreate(BaseModel):
    animal_id: int = Field(..., description="ID of the animal owned by the farmer")
    description: str = Field(..., min_length=1, description="Description of the illness or symptoms observed")
    latitude: Optional[float] = Field(None, description="Optional GPS latitude")
    longitude: Optional[float] = Field(None, description="Optional GPS longitude")


class CaseUpdateDescription(BaseModel):
    description: str = Field(..., min_length=1, description="Updated case description")


class CaseUpdateLocation(BaseModel):
    latitude: float = Field(..., description="GPS latitude")
    longitude: float = Field(..., description="GPS longitude")


class CaseSymptomCreate(BaseModel):
    symptom: str = Field(..., min_length=1, description="Symptom name e.g. Fever, Coughing, Lumps")


class CaseSymptomResponse(BaseModel):
    id: int
    case_id: int
    symptom: str

    model_config = ConfigDict(from_attributes=True)


class CaseImageCreate(BaseModel):
    image_url: str = Field(..., min_length=1, description="URL of the uploaded image")


class CaseImageResponse(BaseModel):
    id: int
    case_id: int
    image_url: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class VoiceRequest(BaseModel):
    transcription: Optional[str] = Field(None, description="Optional voice transcription text")


class VoiceResponse(BaseModel):
    status: str
    message: str
    case_id: int
    transcription: Optional[str] = None


class CaseResponse(BaseModel):
    id: int
    farmer_id: int
    animal_id: int
    description: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str
    symptoms: List[CaseSymptomResponse] = []
    images: List[CaseImageResponse] = []
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
