from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.user import User
from app.schemas.farmer import FarmerProfileUpdate, FarmerLanguageUpdate


async def update_farmer_profile(
    db: AsyncSession,
    user: User,
    data: FarmerProfileUpdate
) -> User:
    """Update profile fields for the authenticated farmer (name, phone, email). Does NOT allow role changes."""
    if data.phone and data.phone != user.phone:
        existing = await db.execute(select(User).where(User.phone == data.phone))
        if existing.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Phone number is already in use"
            )
        user.phone = data.phone

    if data.email and data.email != user.email:
        existing = await db.execute(select(User).where(User.email == data.email))
        if existing.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email address is already in use"
            )
        user.email = data.email

    if data.name:
        user.name = data.name

    await db.commit()
    await db.refresh(user)
    return user


async def update_farmer_language(
    db: AsyncSession,
    user: User,
    data: FarmerLanguageUpdate
) -> User:
    """Update preferred language for the authenticated farmer."""
    user.language = data.language
    await db.commit()
    await db.refresh(user)
    return user
