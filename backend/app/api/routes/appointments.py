"""HTTP endpoints for /appointments: book, reschedule, cancel, complete a visit,
and the doctor's follow-ups and decisions on a visit.

Which visit a caller may change (own visit, own follow-up) is checked in the service.
"""

from fastapi import APIRouter, status

from app.api.deps import BookingUser, CurrentUser, DbSession, DoctorUser
from app.schemas.appointment import (
    AppointmentComplete,
    AppointmentReschedule,
    ConsultationCreate,
    FollowUpCreate,
)
from app.schemas.decision import DecisionCreate
from app.schemas.patient_history import AppointmentRead, DoctorDecisionRead
from app.services import appointment_service, decision_service

router = APIRouter(prefix="/appointments", tags=["appointments"])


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
    appointment_id: int, data: AppointmentComplete, db: DbSession, doctor: DoctorUser
) -> AppointmentRead:
    appointment = appointment_service.complete(db, appointment_id, data, doctor.user_id)
    return AppointmentRead.from_appointment(appointment)


@router.post("/{appointment_id}/follow-ups", status_code=status.HTTP_201_CREATED)
def book_follow_up(
    appointment_id: int, data: FollowUpCreate, db: DbSession, doctor: DoctorUser
) -> AppointmentRead:
    follow_up = appointment_service.book_follow_up(db, doctor.user_id, appointment_id, data)
    return AppointmentRead.from_appointment(follow_up)


@router.post("/{appointment_id}/decisions", status_code=status.HTTP_201_CREATED)
def create_decision(
    appointment_id: int, data: DecisionCreate, db: DbSession, doctor: DoctorUser
) -> DoctorDecisionRead:
    decision = decision_service.create_decision(db, doctor.user_id, appointment_id, data)
    return DoctorDecisionRead.from_decision(decision)
