from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.schemas.animal import AnimalCreate, AnimalUpdate, AnimalResponse
from app.services.animal_service import (
    create_animal,
    get_farmer_animals,
    get_farmer_animal_by_id,
    update_farmer_animal,
    delete_farmer_animal,
)
from app.utils.dependencies import get_current_farmer, get_db

router = APIRouter(prefix="/api/animals", tags=["My Animals"])


@router.post("", response_model=AnimalResponse, status_code=status.HTTP_201_CREATED)
async def add_animal(
    data: AnimalCreate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Register a new animal for the authenticated farmer.
    farmer_id is extracted directly from the authenticated JWT token.
    """
    animal = await create_animal(db, current_user.id, data)
    return animal


@router.get("", response_model=List[AnimalResponse])
async def list_animals(
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve all animals belonging to the authenticated farmer.
    """
    animals = await get_farmer_animals(db, current_user.id)
    return animals


@router.get("/{animal_id}", response_model=AnimalResponse)
async def get_animal(
    animal_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve a specific animal belonging to the authenticated farmer.
    Returns 404 if the animal does not exist or does not belong to the user.
    """
    animal = await get_farmer_animal_by_id(db, animal_id, current_user.id)
    return animal


@router.put("/{animal_id}", response_model=AnimalResponse)
async def update_animal(
    animal_id: int,
    data: AnimalUpdate,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Update details of an animal belonging to the authenticated farmer.
    Returns 404 if the animal does not exist or does not belong to the user.
    """
    updated_animal = await update_farmer_animal(db, animal_id, current_user.id, data)
    return updated_animal


@router.delete("/{animal_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_animal(
    animal_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete an animal belonging to the authenticated farmer.
    Returns 404 if the animal does not exist or does not belong to the user.
    """
    await delete_farmer_animal(db, animal_id, current_user.id)
    return None


# Placeholder Future-History Endpoints
@router.get("/{animal_id}/history")
async def get_animal_history(
    animal_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    [Placeholder] Retrieve medical & case history for an animal.
    Not fully implemented yet.
    """
    await get_farmer_animal_by_id(db, animal_id, current_user.id)
    return {
        "status": "placeholder",
        "message": "Animal medical history feature is coming soon",
        "animal_id": animal_id,
        "history": []
    }


@router.get("/{animal_id}/vaccinations")
async def get_animal_vaccinations(
    animal_id: int,
    current_user: User = Depends(get_current_farmer),
    db: AsyncSession = Depends(get_db)
):
    """
    [Placeholder] Retrieve vaccination records for an animal.
    Not fully implemented yet.
    """
    await get_farmer_animal_by_id(db, animal_id, current_user.id)
    return {
        "status": "placeholder",
        "message": "Vaccination records feature is coming soon",
        "animal_id": animal_id,
        "vaccinations": []
    }
