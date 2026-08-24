from datetime import datetime, timezone
from typing import Sequence, List, Optional
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.alert import Alert, AlertRead
from app.schemas.alert import AlertResponse, AlertReadResponse, SeasonalAdvisoryResponse
from app.services.vet_service import haversine


SAMPLE_DEMO_ALERTS = [
    {
        "title": "Lumpy Skin Disease Outbreak Warning",
        "description": "LSD cases detected in nearby regional farms. Farmers are advised to isolate sick cattle immediately and contact local vets.",
        "type": "DISEASE_OUTBREAK",
        "severity": "HIGH",
        "latitude": 11.5000,
        "longitude": 78.5000
    },
    {
        "title": "Foot & Mouth Disease (FMD) Vaccination Drive",
        "description": "State-wide FMD booster vaccination drive active this month. Ensure all cattle above 4 months are vaccinated.",
        "type": "VACCINATION",
        "severity": "MEDIUM",
        "latitude": None,
        "longitude": None
    },
    {
        "title": "Monsoon Moisture & Fungal Disease Caution",
        "description": "High humidity increases risk of foot rot and fungal skin infections. Maintain dry flooring and clean drinking water.",
        "type": "SEASONAL",
        "severity": "MEDIUM",
        "latitude": None,
        "longitude": None
    }
]


async def seed_alerts_if_empty(db: AsyncSession) -> None:
    """Seed sample/demo alerts if alerts table is empty."""
    res = await db.execute(select(Alert))
    if not res.scalars().first():
        for alert_data in SAMPLE_DEMO_ALERTS:
            alert = Alert(**alert_data)
            db.add(alert)
        await db.commit()


async def get_farmer_alerts(
    db: AsyncSession,
    farmer_id: int
) -> List[AlertResponse]:
    """Retrieve active alerts for the authenticated farmer with read status."""
    await seed_alerts_if_empty(db)

    # Fetch alerts
    res = await db.execute(select(Alert).order_by(Alert.created_at.desc()))
    alerts = res.scalars().all()

    # Fetch read IDs for this farmer
    read_res = await db.execute(select(AlertRead.alert_id).where(AlertRead.farmer_id == farmer_id))
    read_alert_ids = set(read_res.scalars().all())

    alert_responses: List[AlertResponse] = []
    for a in alerts:
        a_resp = AlertResponse.model_validate(a)
        a_resp.is_read = a.id in read_alert_ids
        alert_responses.append(a_resp)

    return alert_responses


async def get_alert_by_id(
    db: AsyncSession,
    alert_id: int,
    farmer_id: int
) -> AlertResponse:
    """Retrieve details of a single alert."""
    await seed_alerts_if_empty(db)

    res = await db.execute(select(Alert).where(Alert.id == alert_id))
    alert = res.scalar_one_or_none()
    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found"
        )

    read_res = await db.execute(
        select(AlertRead).where(AlertRead.alert_id == alert_id, AlertRead.farmer_id == farmer_id)
    )
    is_read = read_res.scalar_one_or_none() is not None

    a_resp = AlertResponse.model_validate(alert)
    a_resp.is_read = is_read
    return a_resp


async def mark_alert_as_read(
    db: AsyncSession,
    alert_id: int,
    farmer_id: int
) -> AlertReadResponse:
    """Mark an alert as read by the authenticated farmer."""
    await get_alert_by_id(db, alert_id, farmer_id)

    # Check if already read
    read_res = await db.execute(
        select(AlertRead).where(AlertRead.alert_id == alert_id, AlertRead.farmer_id == farmer_id)
    )
    alert_read = read_res.scalar_one_or_none()
    if not alert_read:
        alert_read = AlertRead(alert_id=alert_id, farmer_id=farmer_id)
        db.add(alert_read)
        await db.commit()
        await db.refresh(alert_read)

    return AlertReadResponse.model_validate(alert_read)


async def get_nearby_disease_alerts(
    db: AsyncSession,
    farmer_id: int,
    latitude: float,
    longitude: float,
    radius_km: float = 50.0
) -> List[AlertResponse]:
    """Retrieve disease outbreak alerts near the given GPS coordinates."""
    await seed_alerts_if_empty(db)

    res = await db.execute(
        select(Alert).where(Alert.type == "DISEASE_OUTBREAK", Alert.latitude.isnot(None), Alert.longitude.isnot(None))
    )
    alerts = res.scalars().all()

    read_res = await db.execute(select(AlertRead.alert_id).where(AlertRead.farmer_id == farmer_id))
    read_alert_ids = set(read_res.scalars().all())

    nearby: List[AlertResponse] = []
    for a in alerts:
        if a.latitude is not None and a.longitude is not None:
            dist = haversine(latitude, longitude, a.latitude, a.longitude)
            if dist <= radius_km or radius_km >= 500:
                a_resp = AlertResponse.model_validate(a)
                a_resp.is_read = a.id in read_alert_ids
                a_resp.distance_km = round(dist, 2)
                nearby.append(a_resp)

    nearby.sort(key=lambda x: x.distance_km if x.distance_km is not None else 99999)
    return nearby


def get_seasonal_advisories() -> List[SeasonalAdvisoryResponse]:
    """Return seasonal health advisories for livestock management."""
    return [
        SeasonalAdvisoryResponse(
            season="MONSOON",
            title="Monsoon Health & Sanitation Advisory",
            advisories=[
                "Keep animal sheds well-ventilated, dry, and elevated off flood zones.",
                "Inspect hooves daily for signs of foot rot or fungal infection.",
                "Ensure clean, boiled or sanitized drinking water to prevent waterborne parasites."
            ]
        ),
        SeasonalAdvisoryResponse(
            season="SUMMER",
            title="Summer Heat Stress Management",
            advisories=[
                "Provide continuous shade and clean drinking water available 24/7.",
                "Avoid heavy grazing during peak afternoon sunlight (12 PM - 3 PM).",
                "Monitor for signs of heat stroke: rapid panting, drooling, and weakness."
            ]
        ),
        SeasonalAdvisoryResponse(
            season="WINTER",
            title="Winter Cold & Deworming Advisory",
            advisories=[
                "Protect young calves and goats from cold winds using warm burlap/curtains.",
                "Administer scheduled winter deworming treatments as recommended by local vets.",
                "Maintain high-calorie green fodder and nutritional supplements."
            ]
        )
    ]
