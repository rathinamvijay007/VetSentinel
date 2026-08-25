from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.farmer import FarmerProfileResponse, FarmerProfileUpdate, FarmerLanguageUpdate
from app.services.farmer_service import update_farmer_profile, update_farmer_language
from app.utils.dependencies import get_current_farmer, get_db

router = APIRouter(prefix="/api/farmer", tags=["Farmer Profile"])


@router.get("/profile", response_model=FarmerProfileResponse)
async def get_profile(
    current_user: User = Depends(get_current_farmer)
):
    """
    Get authenticated farmer's profile.
    Farmer ID is retrieved strictly from the JWT authentication token.
    """
    return current_user


@router.put("/profile", response_model=FarmerProfileResponse)
async def update_profile(
    data: FarmerProfileUpdate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Update authenticated farmer's profile (name, phone, email).
    Farmer ID is retrieved from JWT token. User role cannot be modified.
    """
    updated_user = await update_farmer_profile(db, current_user, data)
    return updated_user


@router.put("/language", response_model=FarmerProfileResponse)
async def update_language(
    data: FarmerLanguageUpdate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Update authenticated farmer's preferred language (e.g. en, ta, hi).
    Farmer ID is retrieved from JWT token.
    """
    updated_user = await update_farmer_language(db, current_user, data)
    return updated_user
