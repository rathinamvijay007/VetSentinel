from datetime import datetime, timezone
from typing import Sequence, List
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.appointment import Appointment
from app.models.case_event import CaseEvent
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentUpdate,
    CaseTimelineEvent,
    CaseTrackingResponse,
)
from app.services.case_service import get_farmer_case_by_id
from app.services.vet_service import get_vet_by_id


async def create_appointment(
    db: AsyncSession,
    farmer_id: int,
    data: AppointmentCreate
) -> Appointment:
    """Book a new veterinary appointment for a case owned by the authenticated farmer."""
    # 1. Verify case ownership
    case = await get_farmer_case_by_id(db, data.case_id, farmer_id)

    # 2. Verify vet existence
    vet = await get_vet_by_id(db, data.vet_id)

    # 3. Create appointment record
    appointment = Appointment(
        case_id=data.case_id,
        farmer_id=farmer_id,
        vet_id=data.vet_id,
        appointment_date=data.appointment_date,
        status="REQUESTED"
    )
    db.add(appointment)

    # 4. Update case status
    case.status = "APPOINTMENT_BOOKED"

    # 5. Log timeline event
    event = CaseEvent(
        case_id=case.id,
        event_type="APPOINTMENT_REQUESTED",
        description=f"Appointment requested with {vet.name} on {data.appointment_date.strftime('%Y-%m-%d %H:%M')}"
    )
    db.add(event)

    await db.commit()
    await db.refresh(appointment)
    return appointment


async def get_farmer_appointments(
    db: AsyncSession,
    farmer_id: int
) -> Sequence[Appointment]:
    """Retrieve all appointments belonging to the authenticated farmer."""
    res = await db.execute(
        select(Appointment).where(Appointment.farmer_id == farmer_id).order_by(Appointment.created_at.desc())
    )
    return res.scalars().all()


async def get_farmer_appointment_by_id(
    db: AsyncSession,
    appointment_id: int,
    farmer_id: int
) -> Appointment:
    """Retrieve a single appointment belonging to the authenticated farmer."""
    res = await db.execute(
        select(Appointment).where(Appointment.id == appointment_id, Appointment.farmer_id == farmer_id)
    )
    appointment = res.scalar_one_or_none()
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found or access denied"
        )
    return appointment


async def update_appointment(
    db: AsyncSession,
    appointment_id: int,
    farmer_id: int,
    data: AppointmentUpdate
) -> Appointment:
    """Update appointment status (e.g. CANCELLED) for the authenticated farmer."""
    appointment = await get_farmer_appointment_by_id(db, appointment_id, farmer_id)

    if data.status:
        # Prevent non-admin status changes like FORCE_COMPLETED unless appropriate
        allowed_statuses = ["CANCELLED", "REQUESTED"]
        if data.status not in allowed_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Status update to '{data.status}' is not permitted for farmers"
            )

        appointment.status = data.status
        if data.status == "CANCELLED":
            event = CaseEvent(
                case_id=appointment.case_id,
                event_type="APPOINTMENT_CANCELLED",
                description="Appointment was cancelled by farmer"
            )
            db.add(event)

    await db.commit()
    await db.refresh(appointment)
    return appointment


async def cancel_appointment(
    db: AsyncSession,
    appointment_id: int,
    farmer_id: int
) -> Appointment:
    """Soft-cancel an appointment for the authenticated farmer."""
    return await update_appointment(db, appointment_id, farmer_id, AppointmentUpdate(status="CANCELLED"))


async def get_case_timeline(
    db: AsyncSession,
    case_id: int,
    farmer_id: int
) -> List[CaseTimelineEvent]:
    """Retrieve timeline events for a case owned by the authenticated farmer."""
    case = await get_farmer_case_by_id(db, case_id, farmer_id)

    events_list: List[CaseTimelineEvent] = [
        CaseTimelineEvent(
            event="CASE_CREATED",
            description=f"Health case reported: '{case.description[:50]}...'",
            timestamp=case.created_at
        )
    ]

    # Add AI Assessment events
    for ai in case.ai_assessments:
        events_list.append(
            CaseTimelineEvent(
                event="AI_ANALYZED",
                description=f"AI assessment: {ai.possible_condition} ({ai.risk_level} risk)",
                timestamp=ai.created_at
            )
        )

    # Add explicitly logged case events
    for ev in case.events:
        events_list.append(
            CaseTimelineEvent(
                event=ev.event_type,
                description=ev.description,
                timestamp=ev.created_at
            )
        )

    events_list.sort(key=lambda x: x.timestamp)
    return events_list


async def get_case_tracking(
    db: AsyncSession,
    case_id: int,
    farmer_id: int
) -> CaseTrackingResponse:
    """Retrieve tracking summary and next action for a case."""
    case = await get_farmer_case_by_id(db, case_id, farmer_id)

    ai_completed = len(case.ai_assessments) > 0
    appointment_booked = len(case.appointments) > 0
    vet_assigned = any(a.status in ["REQUESTED", "CONFIRMED"] for a in case.appointments)

    if case.status in ["RESOLVED", "CLOSED"]:
        next_action = "Case closed. Monitor animal health."
    elif appointment_booked:
        next_action = "Awaiting veterinary consultation"
    elif ai_completed:
        next_action = "Book a veterinary appointment"
    else:
        next_action = "Run AI health analysis"

    return CaseTrackingResponse(
        case_id=case.id,
        status=case.status,
        ai_completed=ai_completed,
        appointment_booked=appointment_booked,
        vet_assigned=vet_assigned,
        next_action=next_action
    )
