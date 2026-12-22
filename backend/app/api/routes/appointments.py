"""HTTP endpoints for /appointments: list visits for a calendar, book, reschedule, cancel,
complete a visit, and the doctor's follow-ups and decisions on a visit.

Which visits a caller may see or change (a patient's own, a doctor's own) is checked in the service.
"""

from fastapi import APIRouter, status

from app.api.deps import BookingUser, CurrentUser, DbSession, DoctorOrAdminUser
from app.schemas.appointment import (
    AppointmentComplete,
    AppointmentReschedule,
    ConsultationCreate,
    FollowUpCreate,
    VisitStatuses,
)
from app.schemas.decision import DecisionCreate
from app.schemas.page import FromDay, ToDay
from app.schemas.patient_history import AppointmentRead, DoctorDecisionRead
from app.services import appointment_service, decision_service

router = APIRouter(prefix="/appointments", tags=["appointments"])


@router.get("")
def list_visits(
    db: DbSession,
    caller: CurrentUser,
    first_day: FromDay = None,
    last_day: ToDay = None,
    doctor_id: int | None = None,
    patient_id: int | None = None,
    statuses: VisitStatuses = None,
) -> list[AppointmentRead]:
    """Visits for a calendar: a patient gets their own, a doctor theirs, staff / admin all."""
    visits = appointment_service.list_visits(
        db, caller, first_day, last_day, doctor_id, patient_id, statuses or ()
    )
    return [AppointmentRead.from_appointment(visit) for visit in visits]


@router.post("", status_code=status.HTTP_201_CREATED)
def book_consultation(
    data: ConsultationCreate, db: DbSession, caller: BookingUser
) -> AppointmentRead:
    appointment = appointment_service.book_consultation(db, data, caller)
    return AppointmentRead.from_appointment(appointment)


@router.patch("/{appointment_id}/reschedule")
def reschedule_appointment(
    appointment_id: int, data: AppointmentReschedule, db: DbSession, caller: CurrentUser
) -> AppointmentRead:
    appointment = appointment_service.reschedule(db, appointment_id, data, caller)
    return AppointmentRead.from_appointment(appointment)


@router.post("/{appointment_id}/cancel")
def cancel_appointment(appointment_id: int, db: DbSession, caller: CurrentUser) -> AppointmentRead:
    appointment = appointment_service.cancel(db, appointment_id, caller)
    return AppointmentRead.from_appointment(appointment)


@router.post("/{appointment_id}/complete")
def complete_appointment(
    appointment_id: int, data: AppointmentComplete, db: DbSession, caller: DoctorOrAdminUser
) -> AppointmentRead:
    appointment = appointment_service.complete(db, appointment_id, data, caller)
    return AppointmentRead.from_appointment(appointment)


@router.post("/{appointment_id}/follow-ups", status_code=status.HTTP_201_CREATED)
def book_follow_up(
    appointment_id: int, data: FollowUpCreate, db: DbSession, caller: DoctorOrAdminUser
) -> AppointmentRead:
    follow_up = appointment_service.book_follow_up(db, caller, appointment_id, data)
    return AppointmentRead.from_appointment(follow_up)


@router.post("/{appointment_id}/decisions", status_code=status.HTTP_201_CREATED)
def create_decision(
    appointment_id: int, data: DecisionCreate, db: DbSession, caller: DoctorOrAdminUser
) -> DoctorDecisionRead:
    decision = decision_service.create_decision(db, caller, appointment_id, data)
    return DoctorDecisionRead.from_decision(decision)
