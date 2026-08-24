from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.case import (
    CaseCreate,
    CaseUpdateDescription,
    CaseUpdateLocation,
    CaseSymptomCreate,
    CaseSymptomResponse,
    CaseImageCreate,
    CaseImageResponse,
    VoiceRequest,
    VoiceResponse,
    CaseResponse,
)
from app.schemas.appointment import CaseTimelineEvent, CaseTrackingResponse
from app.services.case_service import (
    create_case,
    get_farmer_cases,
    get_farmer_case_by_id,
    update_case_description,
    update_case_location,
    add_case_symptom,
    add_case_image,
    process_voice,
)
from app.services.appointment_service import get_case_timeline, get_case_tracking
from app.utils.dependencies import get_current_farmer, get_db

router = APIRouter(prefix="/api/cases", tags=["Cases & Health Issues"])


@router.post("", response_model=CaseResponse, status_code=status.HTTP_201_CREATED)
async def report_case(
    data: CaseCreate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Report a new animal health case.
    farmer_id is automatically assigned from the authenticated JWT token.
    Validates that the specified animal_id belongs to the authenticated farmer.
    """
    case = await create_case(db, current_user.id, data)
    return case


@router.get("", response_model=List[CaseResponse])
async def list_cases(
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve all health cases belonging to the authenticated farmer.
    """
    cases = await get_farmer_cases(db, current_user.id)
    return cases


@router.get("/{case_id}", response_model=CaseResponse)
async def get_case(
    case_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve details of a specific case belonging to the authenticated farmer.
    Returns 404 if the case does not exist or does not belong to the user.
    """
    case = await get_farmer_case_by_id(db, case_id, current_user.id)
    return case


@router.put("/{case_id}/description", response_model=CaseResponse)
async def update_description(
    case_id: int,
    data: CaseUpdateDescription,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Update the description of a case belonging to the authenticated farmer.
    """
    case = await update_case_description(db, case_id, current_user.id, data.description)
    return case


@router.put("/{case_id}/location", response_model=CaseResponse)
async def update_location(
    case_id: int,
    data: CaseUpdateLocation,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Update GPS location (latitude & longitude) for a case.
    """
    case = await update_case_location(db, case_id, current_user.id, data.latitude, data.longitude)
    return case


@router.post("/{case_id}/symptoms", response_model=CaseSymptomResponse, status_code=status.HTTP_201_CREATED)
async def add_symptom(
    case_id: int,
    data: CaseSymptomCreate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Add a symptom entry to an existing case.
    """
    symptom = await add_case_symptom(db, case_id, current_user.id, data)
    return symptom


@router.post("/{case_id}/images", response_model=CaseImageResponse, status_code=status.HTTP_201_CREATED)
async def add_image(
    case_id: int,
    data: CaseImageCreate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Add an image URL to an existing case (MVP placeholder).
    """
    image = await add_case_image(db, case_id, current_user.id, data)
    return image


@router.post("/{case_id}/voice", response_model=VoiceResponse)
async def process_voice_note(
    case_id: int,
    data: VoiceRequest = VoiceRequest(),
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    [MVP Placeholder] Process voice transcription or voice note for a case.
    """
    result = await process_voice(db, case_id, current_user.id, data.transcription)
    return result


@router.get("/{case_id}/timeline", response_model=List[CaseTimelineEvent])
async def get_timeline(
    case_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve chronological event timeline for a case.
    """
    return await get_case_timeline(db, case_id, current_user.id)


@router.get("/{case_id}/tracking", response_model=CaseTrackingResponse)
async def get_tracking_summary(
    case_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve current tracking status and recommended next action for a case.
    """
    return await get_case_tracking(db, case_id, current_user.id)
