from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.vet import VetResponse, VetAvailabilityResponse, VetLocationResponse
from app.services.vet_service import (
    get_nearby_vets,
    search_vets,
    filter_vets,
    get_vet_by_id,
)
from app.utils.dependencies import get_db

router = APIRouter(prefix="/api/vets", tags=["Vet Discovery"])


@router.get("/nearby", response_model=List[VetResponse])
async def list_nearby_vets(
    latitude: float = Query(..., description="User GPS latitude"),
    longitude: float = Query(..., description="User GPS longitude"),
    radius_km: float = Query(50.0, description="Search radius in kilometers"),
    db: AsyncSession = Depends(get_db)
):
    """
    Search nearby veterinary providers sorted by Haversine distance.
    """
    return await get_nearby_vets(db, latitude, longitude, radius_km)


@router.get("/search", response_model=List[VetResponse])
async def search_veterinarians(
    name: Optional[str] = Query(None, description="Search by provider name"),
    specialization: Optional[str] = Query(None, description="Search by specialization"),
    type: Optional[str] = Query(None, description="Search by provider type"),
    db: AsyncSession = Depends(get_db)
):
    """
    Search veterinary providers by name, specialization, or type.
    """
    return await search_vets(db, name, specialization, type)


@router.get("/filter", response_model=List[VetResponse])
async def filter_veterinarians(
    type: Optional[str] = Query(None, description="Filter by provider type"),
    specialization: Optional[str] = Query(None, description="Filter by specialization"),
    is_available: Optional[bool] = Query(None, description="Filter by availability"),
    db: AsyncSession = Depends(get_db)
):
    """
    Filter veterinary providers by criteria.
    """
    return await filter_vets(db, type, specialization, is_available)


@router.get("/{vet_id}", response_model=VetResponse)
async def get_vet(
    vet_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Get detailed information for a single veterinary provider.
    """
    return await get_vet_by_id(db, vet_id)


@router.get("/{vet_id}/availability", response_model=VetAvailabilityResponse)
async def get_vet_availability(
    vet_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Check if a veterinary provider is currently available.
    """
    vet = await get_vet_by_id(db, vet_id)
    return VetAvailabilityResponse(vet_id=vet.id, is_available=vet.is_available)


@router.get("/{vet_id}/location", response_model=VetLocationResponse)
async def get_vet_location(
    vet_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Get latitude and longitude coordinates of a veterinary provider.
    """
    vet = await get_vet_by_id(db, vet_id)
    return VetLocationResponse(vet_id=vet.id, latitude=vet.latitude, longitude=vet.longitude)
