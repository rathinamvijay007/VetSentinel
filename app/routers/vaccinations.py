from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.vaccination import (
    VaccinationCreate,
    VaccinationResponse,
    VaccinationReminderResponse,
)
from app.services.vaccination_service import (
    add_vaccination,
    get_animal_vaccinations,
    get_vaccination_reminders,
)
from app.utils.dependencies import get_current_farmer, get_db

router = APIRouter(tags=["Vaccinations"])


@router.post("/api/animals/{animal_id}/vaccinations", response_model=VaccinationResponse, status_code=status.HTTP_201_CREATED)
async def record_vaccination(
    animal_id: int,
    data: VaccinationCreate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Record a vaccination for an animal owned by the authenticated farmer.
    """
    return await add_vaccination(db, animal_id, current_user.id, data)


@router.get("/api/animals/{animal_id}/vaccinations", response_model=List[VaccinationResponse])
async def list_vaccinations(
    animal_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve vaccination records for an animal owned by the authenticated farmer.
    """
    return await get_animal_vaccinations(db, animal_id, current_user.id)


@router.get("/api/vaccination-reminders", response_model=List[VaccinationReminderResponse])
async def list_vaccination_reminders(
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve upcoming vaccination reminders due within the next 30 days for all animals owned by the authenticated farmer.
    """
    return await get_vaccination_reminders(db, current_user.id)
