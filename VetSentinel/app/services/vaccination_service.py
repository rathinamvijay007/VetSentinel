from datetime import date, timedelta
from typing import Sequence, List
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.animal import Animal
from app.models.vaccination import Vaccination
from app.schemas.vaccination import VaccinationCreate, VaccinationReminderResponse
from app.services.animal_service import get_farmer_animal_by_id


async def add_vaccination(
    db: AsyncSession,
    animal_id: int,
    farmer_id: int,
    data: VaccinationCreate
) -> Vaccination:
    """Record a vaccination for an animal owned by the authenticated farmer."""
    # Verify animal ownership
    animal = await get_farmer_animal_by_id(db, animal_id, farmer_id)

    vaccination = Vaccination(
        animal_id=animal.id,
        vaccine_name=data.vaccine_name,
        vaccination_date=data.vaccination_date,
        next_due_date=data.next_due_date
    )
    db.add(vaccination)
    await db.commit()
    await db.refresh(vaccination)
    return vaccination


async def get_animal_vaccinations(
    db: AsyncSession,
    animal_id: int,
    farmer_id: int
) -> Sequence[Vaccination]:
    """Retrieve vaccination records for an animal owned by the authenticated farmer."""
    # Verify animal ownership
    animal = await get_farmer_animal_by_id(db, animal_id, farmer_id)

    res = await db.execute(
        select(Vaccination).where(Vaccination.animal_id == animal.id).order_by(Vaccination.vaccination_date.desc())
    )
    return res.scalars().all()


async def get_vaccination_reminders(
    db: AsyncSession,
    farmer_id: int,
    days_ahead: int = 30
) -> List[VaccinationReminderResponse]:
    """Retrieve upcoming vaccination reminders due within the next N days for all animals of the farmer."""
    # Fetch farmer animals
    anim_res = await db.execute(select(Animal).where(Animal.farmer_id == farmer_id))
    animals = anim_res.scalars().all()
    animal_map = {a.id: a.name for a in animals}

    if not animal_map:
        return []

    today = date.today()
    max_due = today + timedelta(days=days_ahead)

    res = await db.execute(
        select(Vaccination).where(
            Vaccination.animal_id.in_(list(animal_map.keys())),
            Vaccination.next_due_date.isnot(None),
            Vaccination.next_due_date >= today,
            Vaccination.next_due_date <= max_due
        ).order_by(Vaccination.next_due_date.asc())
    )
    vaccinations = res.scalars().all()

    reminders: List[VaccinationReminderResponse] = []
    for v in vaccinations:
        days_rem = (v.next_due_date - today).days if v.next_due_date else 0
        reminders.append(
            VaccinationReminderResponse(
                animal_id=v.animal_id,
                animal_name=animal_map.get(v.animal_id, "Unknown"),
                vaccine_name=v.vaccine_name,
                next_due_date=v.next_due_date,
                days_remaining=days_rem
            )
        )

    return reminders
