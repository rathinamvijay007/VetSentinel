from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from app.models.user import User
from app.schemas.user import UserRegister, UserLogin, TokenResponse
from app.utils.security import hash_password, verify_password, create_access_token


async def register_farmer(db: AsyncSession, data: UserRegister) -> User:
    """Register a new farmer user."""
    # Check phone uniqueness
    result_phone = await db.execute(select(User).where(User.phone == data.phone))
    if result_phone.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number is already registered"
        )

    # Check email uniqueness if provided
    if data.email:
        result_email = await db.execute(select(User).where(User.email == data.email))
        if result_email.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email address is already registered"
            )

    # Hash password and create user
    hashed_pw = hash_password(data.password)
    user = User(
        name=data.name,
        phone=data.phone,
        email=data.email if data.email else None,
        password_hash=hashed_pw,
        role=data.role if data.role else "FARMER",
        language=data.language if data.language else "en"
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def login_farmer(db: AsyncSession, data: UserLogin) -> TokenResponse:
    """Authenticate user with phone/email and password, returning JWT access token."""
    result = await db.execute(
        select(User).where(or_(User.phone == data.identifier, User.email == data.identifier))
    )
    user = result.scalar_one_or_none()

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid phone/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token_payload = {
        "sub": str(user.id),
        "role": user.role,
        "phone": user.phone
    }
    access_token = create_access_token(data=token_payload)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user_id=user.id,
        role=user.role
    )
