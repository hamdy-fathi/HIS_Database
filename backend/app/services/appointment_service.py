"""Clinic visits (appointments): book a consultation or a follow-up, reschedule, cancel, complete.

Knows nothing about HTTP. The route checked the role; the rules about WHICH visit a caller may
touch (own visit, own follow-up) are checked here.

Only _book() inserts a visit, and it always takes the doctor lock first (plan 5.3 point 1).
Lock order: the visit row -> the doctor row (see availability_service).
After a visit is saved, calendar_service copies the change to the doctor's Google Calendar.
"""

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import HOSPITAL_TIMEZONE
from app.core.errors import ConflictError, ForbiddenError, NotFoundError, UnprocessableError
from app.core.security import AccessTokenPayload
from app.models.appointment import Appointment, AppointmentStatus, AppointmentType
from app.models.patient import Patient
from app.models.user import UserRole
from app.schemas.appointment import (
    AppointmentComplete,
    AppointmentReschedule,
    ConsultationCreate,
    FollowUpCreate,
)
from app.services import availability_service, calendar_service

APPOINTMENT_NOT_FOUND = "Appointment not found"
PATIENT_NOT_FOUND = "Patient not found"
PATIENT_ID_REQUIRED = "patient_id is required when an employee books a visit"
PATIENT_ID_NOT_ALLOWED = "A patient books for themselves: leave patient_id out"
NOT_YOUR_VISIT = "Only the doctor of this visit can do this"
CANNOT_CHANGE_VISIT = "You can't change this visit"
ONLY_BOOKED_CAN_CHANGE = "Only a booked visit can be changed"
ONLY_BOOKED_CAN_COMPLETE = "Only a booked visit can be completed"
ALREADY_STARTED = "This visit has already started"
NOT_STARTED_YET = "This visit has not started yet"
FOLLOW_UP_NEEDS_COMPLETED = "A follow-up needs a completed visit"
PATIENT_DELETED = "The patient of this visit was deleted"


# ---------- booking ----------


def book_consultation(
    db: Session, data: ConsultationCreate, caller: AccessTokenPayload
) -> Appointment:
    patient_id = _patient_of_booking(data, caller)
    if db.get(Patient, patient_id) is None:
        raise NotFoundError(PATIENT_NOT_FOUND)
    consultation = Appointment(
        patient_id=patient_id,
        doctor_id=data.doctor_id,
        type=AppointmentType.CONSULTATION,
        booked_by_id=caller.user_id,  # from the token, never the body
        notes=data.notes,
    )
    return _book(db, consultation, data.scheduled_at)


def book_follow_up(
    db: Session, doctor_id: int, earlier_visit_id: int, data: FollowUpCreate
) -> Appointment:
    """G7: the doctor books it with himself, after one of HIS completed visits of the patient."""
    earlier_visit = get_appointment(db, earlier_visit_id)
    check_is_visit_doctor(earlier_visit, doctor_id)
    if earlier_visit.status != AppointmentStatus.COMPLETED:
        raise ConflictError(FOLLOW_UP_NEEDS_COMPLETED)
    if earlier_visit.patient_id is None:
        raise ConflictError(PATIENT_DELETED)
    follow_up = Appointment(
        patient_id=earlier_visit.patient_id,
        doctor_id=doctor_id,
        type=AppointmentType.FOLLOW_UP,
        follow_up_of_id=earlier_visit.id,
        booked_by_id=doctor_id,
        notes=data.notes,
    )
    return _book(db, follow_up, data.scheduled_at)


def _book(db: Session, appointment: Appointment, scheduled_at: datetime) -> Appointment:
    """The ONLY place a new visit is saved: lock the doctor, check the slot, insert, commit."""
    availability_service.lock_doctor(db, appointment.doctor_id)
    availability_service.check_slot_is_free(db, appointment.doctor_id, scheduled_at)
    appointment.scheduled_at = scheduled_at
    appointment.ends_at = scheduled_at + availability_service.VISIT_LENGTH  # D13
    db.add(appointment)
    db.commit()  # releases the lock
    calendar_service.put_visit_in_calendar(db, appointment)
    return appointment


def _patient_of_booking(data: ConsultationCreate, caller: AccessTokenPayload) -> int:
    """A patient books for themselves (id from the token); staff / admin name the patient."""
    if caller.role == UserRole.PATIENT:
        if data.patient_id is not None:
            raise UnprocessableError(PATIENT_ID_NOT_ALLOWED)
        return caller.user_id
    if data.patient_id is None:
        raise UnprocessableError(PATIENT_ID_REQUIRED)
    return data.patient_id


# ---------- changing a booked visit ----------


def reschedule(
    db: Session, appointment_id: int, data: AppointmentReschedule, caller: AccessTokenPayload
) -> Appointment:
    appointment = _get_for_change(db, appointment_id, caller)
    availability_service.lock_doctor(db, appointment.doctor_id)
    # Its own old time is not "busy": moving 30 minutes later inside the same hour is allowed.
    availability_service.check_slot_is_free(
        db, appointment.doctor_id, data.scheduled_at, ignore_appointment_id=appointment.id
    )
    appointment.scheduled_at = data.scheduled_at
    appointment.ends_at = data.scheduled_at + availability_service.VISIT_LENGTH
    db.commit()
    calendar_service.put_visit_in_calendar(db, appointment)
    return appointment


def cancel(db: Session, appointment_id: int, caller: AccessTokenPayload) -> Appointment:
    """status = cancelled: the time is free again. D15: decisions are not touched."""
    appointment = _get_for_change(db, appointment_id, caller)
    appointment.status = AppointmentStatus.CANCELLED
    db.commit()
    calendar_service.remove_visit_from_calendar(db, appointment)
    return appointment


def complete(
    db: Session, appointment_id: int, data: AppointmentComplete, doctor_id: int
) -> Appointment:
    """The visit's doctor writes the outcome, once the visit has started."""
    appointment = get_appointment(db, appointment_id, lock=True)
    check_is_visit_doctor(appointment, doctor_id)
    if appointment.status != AppointmentStatus.BOOKED:
        raise ConflictError(ONLY_BOOKED_CAN_COMPLETE)
    if appointment.scheduled_at > datetime.now(HOSPITAL_TIMEZONE):
        raise ConflictError(NOT_STARTED_YET)
    appointment.status = AppointmentStatus.COMPLETED
    appointment.outcome = data.outcome
    appointment.price_paid = data.price_paid
    if data.notes is not None:
        appointment.notes = data.notes
    db.commit()
    return appointment


def _get_for_change(db: Session, appointment_id: int, caller: AccessTokenPayload) -> Appointment:
    """The visit, locked, if this caller may reschedule / cancel it now. Else 404 / 403 / 409."""
    appointment = get_appointment(db, appointment_id, lock=True)
    _check_can_change(appointment, caller)
    if appointment.status != AppointmentStatus.BOOKED:
        raise ConflictError(ONLY_BOOKED_CAN_CHANGE)
    if appointment.scheduled_at <= datetime.now(HOSPITAL_TIMEZONE):
        raise ConflictError(ALREADY_STARTED)
    return appointment


def _check_can_change(appointment: Appointment, caller: AccessTokenPayload) -> None:
    """Staff / admin: any visit. Patient: own visits. Doctor: only a follow-up he booked."""
    if caller.role in (UserRole.STAFF, UserRole.ADMIN):
        return
    if caller.role == UserRole.PATIENT:
        if appointment.patient_id != caller.user_id:
            # 404, not 403: a patient is never told that another patient's visit exists.
            raise NotFoundError(APPOINTMENT_NOT_FOUND)
        return
    is_own_follow_up = (
        appointment.type == AppointmentType.FOLLOW_UP and appointment.doctor_id == caller.user_id
    )
    if not is_own_follow_up:
        raise ForbiddenError(CANNOT_CHANGE_VISIT)


# ---------- shared with decision_service ----------


def get_appointment(db: Session, appointment_id: int, lock: bool = False) -> Appointment:
    """404 if missing. lock=True: SELECT ... FOR UPDATE, so two changes of one visit wait in line
    (e.g. a cancel and a complete at the same moment can't both pass the "is booked" check)."""
    statement = select(Appointment).where(Appointment.id == appointment_id)
    if lock:
        statement = statement.with_for_update()
    appointment = db.scalar(statement)
    if appointment is None:
        raise NotFoundError(APPOINTMENT_NOT_FOUND)
    return appointment


def check_is_visit_doctor(appointment: Appointment, doctor_id: int) -> None:
    if appointment.doctor_id != doctor_id:
        raise ForbiddenError(NOT_YOUR_VISIT)
