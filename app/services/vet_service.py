import math
from typing import Sequence, Optional, List
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_

from app.models.vet import Vet
from app.schemas.vet import VetResponse


def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great-circle distance between two points on the Earth in kilometers."""
    R = 6371.0  # Earth's radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2.0) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2.0) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


SAMPLE_DEMO_VETS = [
    {
        "name": "Dr. R. Kumar (Govt Vet Hospital)",
        "phone": "9876543210",
        "type": "GOVERNMENT_VET",
        "specialization": "Large Animals & Cattle",
        "latitude": 13.0827,
        "longitude": 80.2707,
        "is_available": True
    },
    {
        "name": "Madurai Animal Care Clinic",
        "phone": "9876543211",
        "type": "VETERINARY_CLINIC",
        "specialization": "Dairy & Livestock Care",
        "latitude": 9.9252,
        "longitude": 78.1198,
        "is_available": True
    },
    {
        "name": "Coimbatore Livestock Health Center",
        "phone": "9876543212",
        "type": "VETERINARY_HOSPITAL",
        "specialization": "General Surgery & Vaccination",
        "latitude": 11.0168,
        "longitude": 76.9558,
        "is_available": True
    },
    {
        "name": "Dr. S. Priya (Field Vet)",
        "phone": "9876543213",
        "type": "FIELD_VET",
        "specialization": "Cattle & Small Ruminants",
        "latitude": 11.6643,
        "longitude": 78.1460,
        "is_available": True
    },
    {
        "name": "Trichy Veterinary Poly Clinic",
        "phone": "9876543214",
        "type": "VETERINARY_HOSPITAL",
        "specialization": "Obstetrics & Artificial Insemination",
        "latitude": 10.7905,
        "longitude": 78.7047,
        "is_available": False
    },
    {
        "name": "Kallakurichi Animal Health Worker",
        "phone": "9876543215",
        "type": "ANIMAL_HEALTH_WORKER",
        "specialization": "First Aid & Preventive Care",
        "latitude": 11.7384,
        "longitude": 78.9639,
        "is_available": True
    }
]


async def seed_vets_if_empty(db: AsyncSession) -> None:
    """Seed sample/demo veterinary providers if vets table is empty."""
    res = await db.execute(select(Vet))
    if not res.scalars().first():
        for vet_data in SAMPLE_DEMO_VETS:
            vet = Vet(**vet_data)
            db.add(vet)
        await db.commit()


async def get_nearby_vets(
    db: AsyncSession,
    latitude: float,
    longitude: float,
    radius_km: float = 50.0
) -> List[VetResponse]:
    """Retrieve nearby veterinary providers sorted by Haversine distance."""
    await seed_vets_if_empty(db)

    res = await db.execute(select(Vet))
    vets = res.scalars().all()

    nearby: List[VetResponse] = []
    for vet in vets:
        dist = haversine(latitude, longitude, vet.latitude, vet.longitude)
        if dist <= radius_km or radius_km >= 500:  # Include if within radius or fallback large search
            v_dict = VetResponse.model_validate(vet)
            v_dict.distance_km = round(dist, 2)
            nearby.append(v_dict)

    nearby.sort(key=lambda x: x.distance_km if x.distance_km is not None else 99999)
    return nearby


async def search_vets(
    db: AsyncSession,
    name: Optional[str] = None,
    specialization: Optional[str] = None,
    type: Optional[str] = None
) -> Sequence[Vet]:
    """Search vets by name, specialization, or provider type."""
    await seed_vets_if_empty(db)

    stmt = select(Vet)
    if name:
        stmt = stmt.where(Vet.name.ilike(f"%{name}%"))
    if specialization:
        stmt = stmt.where(Vet.specialization.ilike(f"%{specialization}%"))
    if type:
        stmt = stmt.where(Vet.type.ilike(f"%{type}%"))

    res = await db.execute(stmt)
    return res.scalars().all()


async def filter_vets(
    db: AsyncSession,
    type: Optional[str] = None,
    specialization: Optional[str] = None,
    is_available: Optional[bool] = None
) -> Sequence[Vet]:
    """Filter vets by type, specialization, or availability status."""
    await seed_vets_if_empty(db)

    stmt = select(Vet)
    if type:
        stmt = stmt.where(Vet.type == type)
    if specialization:
        stmt = stmt.where(Vet.specialization == specialization)
    if is_available is not None:
        stmt = stmt.where(Vet.is_available == is_available)

    res = await db.execute(stmt)
    return res.scalars().all()


async def get_vet_by_id(
    db: AsyncSession,
    vet_id: int
) -> Vet:
    """Retrieve details of a single veterinary provider."""
    await seed_vets_if_empty(db)

    res = await db.execute(select(Vet).where(Vet.id == vet_id))
    vet = res.scalar_one_or_none()
    if not vet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Veterinary provider not found"
        )
    return vet
