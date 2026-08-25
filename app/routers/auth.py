from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.user import UserRegister, UserLogin, TokenResponse, UserProfileResponse
from app.services.auth_service import register_farmer, login_farmer
from app.utils.dependencies import get_db

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=UserProfileResponse, status_code=status.HTTP_201_CREATED)
async def register(
    data: UserRegister,
    db: AsyncSession = Depends(get_db)
):
    """Register a new Farmer account."""
    user = await register_farmer(db, data)
    return user


@router.post("/login", response_model=TokenResponse)
async def login(
    data: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """Authenticate Farmer using phone or email and password."""
    token_response = await login_farmer(db, data)
    return token_response
