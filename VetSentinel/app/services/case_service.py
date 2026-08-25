from typing import Sequence, Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.animal import Animal
from app.models.case import Case, CaseSymptom, CaseImage
from app.schemas.case import (
    CaseCreate,
    CaseSymptomCreate,
    CaseImageCreate,
    VoiceResponse,
)


async def create_case(
    db: AsyncSession,
    farmer_id: int,
    data: CaseCreate
) -> Case:
    """Create a new health case for an animal owned by the authenticated farmer."""
    # Verify animal exists and belongs to the authenticated farmer
    anim_res = await db.execute(
        select(Animal).where(Animal.id == data.animal_id, Animal.farmer_id == farmer_id)
    )
    animal = anim_res.scalar_one_or_none()
    if not animal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Animal not found or does not belong to farmer"
        )

    # Create new case
    case = Case(
        farmer_id=farmer_id,
        animal_id=data.animal_id,
        description=data.description,
        latitude=data.latitude,
        longitude=data.longitude,
        status="OPEN"
    )
    db.add(case)

    # Update animal health status to UNDER_TREATMENT if it was HEALTHY
    if animal.health_status == "HEALTHY":
        animal.health_status = "UNDER_TREATMENT"

    await db.commit()
    await db.refresh(case)
    return case


async def get_farmer_cases(
    db: AsyncSession,
    farmer_id: int
) -> Sequence[Case]:
    """Retrieve all health cases belonging to the authenticated farmer."""
    result = await db.execute(
        select(Case).where(Case.farmer_id == farmer_id).order_by(Case.created_at.desc())
    )
    return result.scalars().all()


async def get_farmer_case_by_id(
    db: AsyncSession,
    case_id: int,
    farmer_id: int
) -> Case:
    """Retrieve a single health case belonging to the authenticated farmer."""
    result = await db.execute(
        select(Case).where(Case.id == case_id, Case.farmer_id == farmer_id)
    )
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Case not found or access denied"
        )
    return case


async def update_case_description(
    db: AsyncSession,
    case_id: int,
    farmer_id: int,
    description: str
) -> Case:
    """Update description of a case belonging to the authenticated farmer."""
    case = await get_farmer_case_by_id(db, case_id, farmer_id)
    case.description = description
    await db.commit()
    await db.refresh(case)
    return case


async def update_case_location(
    db: AsyncSession,
    case_id: int,
    farmer_id: int,
    latitude: float,
    longitude: float
) -> Case:
    """Update GPS location of a case belonging to the authenticated farmer."""
    case = await get_farmer_case_by_id(db, case_id, farmer_id)
    case.latitude = latitude
    case.longitude = longitude
    await db.commit()
    await db.refresh(case)
    return case


async def add_case_symptom(
    db: AsyncSession,
    case_id: int,
    farmer_id: int,
    data: CaseSymptomCreate
) -> CaseSymptom:
    """Add a symptom to a case belonging to the authenticated farmer."""
    case = await get_farmer_case_by_id(db, case_id, farmer_id)
    symptom_record = CaseSymptom(case_id=case.id, symptom=data.symptom)
    db.add(symptom_record)
    await db.commit()
    await db.refresh(symptom_record)
    return symptom_record


async def add_case_image(
    db: AsyncSession,
    case_id: int,
    farmer_id: int,
    data: CaseImageCreate
) -> CaseImage:
    """Add an image URL to a case belonging to the authenticated farmer."""
    case = await get_farmer_case_by_id(db, case_id, farmer_id)
    image_record = CaseImage(case_id=case.id, image_url=data.image_url)
    db.add(image_record)
    await db.commit()
    await db.refresh(image_record)
    return image_record


async def process_voice(
    db: AsyncSession,
    case_id: int,
    farmer_id: int,
    transcription: Optional[str] = None
) -> VoiceResponse:
    """MVP Voice endpoint placeholder."""
    case = await get_farmer_case_by_id(db, case_id, farmer_id)
    if transcription:
        case.description = f"{case.description}\n[Voice Note]: {transcription}"
        await db.commit()
        await db.refresh(case)

    return VoiceResponse(
        status="success",
        message="Voice note processed successfully (MVP placeholder)",
        case_id=case.id,
        transcription=transcription
    )
