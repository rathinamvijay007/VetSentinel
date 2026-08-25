from typing import Sequence
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.animal import Animal
from app.schemas.animal import AnimalCreate, AnimalUpdate


async def create_animal(
    db: AsyncSession,
    farmer_id: int,
    data: AnimalCreate
) -> Animal:
    """Create a new animal for the authenticated farmer."""
    animal = Animal(
        farmer_id=farmer_id,
        **data.model_dump()
    )
    db.add(animal)
    await db.commit()
    await db.refresh(animal)
    return animal


async def get_farmer_animals(
    db: AsyncSession,
    farmer_id: int
) -> Sequence[Animal]:
    """Retrieve all animals belonging to the authenticated farmer."""
    result = await db.execute(
        select(Animal).where(Animal.farmer_id == farmer_id).order_by(Animal.created_at.desc())
    )
    return result.scalars().all()


async def get_farmer_animal_by_id(
    db: AsyncSession,
    animal_id: int,
    farmer_id: int
) -> Animal:
    """Retrieve a single animal belonging to the authenticated farmer, returning 404 if not found or unauthorized."""
    result = await db.execute(
        select(Animal).where(Animal.id == animal_id, Animal.farmer_id == farmer_id)
    )
    animal = result.scalar_one_or_none()
    if not animal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Animal not found"
        )
    return animal


async def update_farmer_animal(
    db: AsyncSession,
    animal_id: int,
    farmer_id: int,
    data: AnimalUpdate
) -> Animal:
    """Update an animal belonging to the authenticated farmer."""
    animal = await get_farmer_animal_by_id(db, animal_id, farmer_id)

    update_dict = data.model_dump(exclude_unset=True)
    for field, value in update_dict.items():
        setattr(animal, field, value)

    await db.commit()
    await db.refresh(animal)
    return animal


async def delete_farmer_animal(
    db: AsyncSession,
    animal_id: int,
    farmer_id: int
) -> None:
    """Delete an animal belonging to the authenticated farmer."""
    animal = await get_farmer_animal_by_id(db, animal_id, farmer_id)
    await db.delete(animal)
    await db.commit()
