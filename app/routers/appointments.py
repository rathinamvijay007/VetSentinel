from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentResponse,
)
from app.services.appointment_service import (
    create_appointment,
    get_farmer_appointments,
    get_farmer_appointment_by_id,
    update_appointment,
    cancel_appointment,
)
from app.utils.dependencies import get_current_farmer, get_db

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])


@router.post("", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
async def book_appointment(
    data: AppointmentCreate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Request a new appointment with a veterinary provider.
    farmer_id is assigned directly from the authenticated JWT token.
    """
    appointment = await create_appointment(db, current_user.id, data)
    return appointment


@router.get("", response_model=List[AppointmentResponse])
async def list_appointments(
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve all appointments belonging to the authenticated farmer.
    """
    return await get_farmer_appointments(db, current_user.id)


@router.get("/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve details of an appointment belonging to the authenticated farmer.
    """
    return await get_farmer_appointment_by_id(db, appointment_id, current_user.id)


@router.put("/{appointment_id}", response_model=AppointmentResponse)
async def modify_appointment(
    appointment_id: int,
    data: AppointmentUpdate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Update status of an appointment (e.g. CANCELLED).
    """
    return await update_appointment(db, appointment_id, current_user.id, data)


@router.delete("/{appointment_id}", response_model=AppointmentResponse)
async def remove_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Soft-cancel an appointment for the authenticated farmer.
    """
    return await cancel_appointment(db, appointment_id, current_user.id)
