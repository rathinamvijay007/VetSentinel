from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


class UserRegister(BaseModel):
    name: str = Field(..., min_length=1, description="Full name of the user")
    phone: str = Field(..., min_length=3, description="Unique phone number")
    email: Optional[str] = Field(None, description="Optional unique email address")
    password: str = Field(..., min_length=6, description="User password")
    role: str = Field("FARMER", description="User role, defaults to FARMER")
    language: str = Field("en", description="Preferred language code, defaults to en")


class UserLogin(BaseModel):
    identifier: str = Field(..., description="Phone number or email address")
    password: str = Field(..., description="Password")


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    role: str


class UserProfileResponse(BaseModel):
    id: int
    name: str
    phone: str
    email: Optional[str] = None
    role: str
    language: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None


class UserLanguageUpdate(BaseModel):
    language: str = Field(..., min_length=1, max_length=10, description="Preferred language code (e.g. en, hi, es)")
