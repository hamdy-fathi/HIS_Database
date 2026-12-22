"""Clinic visits (appointments): list them for a calendar, book a consultation or a follow-up,
reschedule, cancel, complete.

Knows nothing about HTTP. The route checked the role; the rules about WHICH visit a caller may
see or touch (a patient's own visits, a doctor's own visits) are checked here.

Only _book() inserts a visit, and it always takes the doctor lock first (plan 5.3 point 1).
Lock order: the visit row -> the doctor row (see availability_service).
After a visit is saved, calendar_service copies the change to the doctor's Google Calendar.
"""

from collections.abc import Sequence
from datetime import date, datetime, time, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.config import HOSPITAL_TIMEZONE
from app.core.errors import ConflictError, ForbiddenError, NotFoundError, UnprocessableError
from app.core.security import AccessTokenPayload
from app.models.appointment import Appointment, AppointmentStatus, AppointmentType
from app.models.doctor import Doctor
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
PATIENT_ID_REQUIRED = "patient_id is required when an employee books for a patient"
PATIENT_ID_NOT_ALLOWED = "A patient books for themselves: leave patient_id out"
NOT_YOUR_VISIT = "Only the doctor of this visit (or the admin) can do this"
CANNOT_CHANGE_VISIT = "You can't change this visit"
ONLY_BOOKED_CAN_CHANGE = "Only a booked visit can be changed"
ONLY_BOOKED_CAN_COMPLETE = "Only a booked visit can be completed"
ALREADY_STARTED = "This visit has already started"
FOLLOW_UP_NEEDS_COMPLETED = "A follow-up needs a completed visit"
PATIENT_DELETED = "The patient of this visit was deleted"
RANGE_BACKWARDS = "'to' must be the same day as 'from' or later"


def list_visits(
    db: Session,
    caller: AccessTokenPayload,
    first_day: date | None = None,
    last_day: date | None = None,
    doctor_id: int | None = None,
    patient_id: int | None = None,
    statuses: Sequence[AppointmentStatus] = (),
) -> Sequence[Appointment]:
    """Visits sorted by time, for calendars and dashboards. Every filter is optional.

    first_day / last_day: hospital dates, both included (the day the visit starts).
    Whatever filters they send, a patient sees only their own visits and a doctor only the
    visits with them. Staff and the admin see every visit.
    """
    check_day_range(first_day, last_day)
    if caller.role == UserRole.PATIENT:
        patient_id = caller.user_id
    elif caller.role == UserRole.DOCTOR:
        doctor_id = caller.user_id

    statement = (
        select(Appointment)
        .options(  # the doctor's and the patient's names, in the same query
            joinedload(Appointment.doctor).joinedload(Doctor.user),
            joinedload(Appointment.patient).joinedload(Patient.user),
        )
        .order_by(Appointment.scheduled_at, Appointment.id)
    )
    if first_day is not None:
        starts_from = datetime.combine(first_day, time.min, HOSPITAL_TIMEZONE)
        statement = statement.where(Appointment.scheduled_at >= starts_from)
    if last_day is not None:
        next_day = datetime.combine(last_day + timedelta(days=1), time.min, HOSPITAL_TIMEZONE)
        statement = statement.where(Appointment.scheduled_at < next_day)
    if doctor_id is not None:
        statement = statement.where(Appointment.doctor_id == doctor_id)
    if patient_id is not None:
        statement = statement.where(Appointment.patient_id == patient_id)
    if statuses:
        statement = statement.where(Appointment.status.in_(statuses))
    return db.scalars(statement).all()


# ---------- booking ----------


def book_consultation(
    db: Session, data: ConsultationCreate, caller: AccessTokenPayload
) -> Appointment:
    patient_id = patient_of_booking(data.patient_id, caller)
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
    db: Session, caller: AccessTokenPayload, earlier_visit_id: int, data: FollowUpCreate
) -> Appointment:
    """G7: with the doctor of the earlier visit, after it was completed. Booked by that doctor,
    or by the admin for them."""
    earlier_visit = get_appointment(db, earlier_visit_id)
    check_is_visit_doctor(earlier_visit, caller)
    if earlier_visit.status != AppointmentStatus.COMPLETED:
        raise ConflictError(FOLLOW_UP_NEEDS_COMPLETED)
    if earlier_visit.patient_id is None:
        raise ConflictError(PATIENT_DELETED)
    follow_up = Appointment(
        patient_id=earlier_visit.patient_id,
        doctor_id=earlier_visit.doctor_id,
        type=AppointmentType.FOLLOW_UP,
        follow_up_of_id=earlier_visit.id,
        booked_by_id=caller.user_id,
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


def patient_of_booking(patient_id: int | None, caller: AccessTokenPayload) -> int:
    """A patient books for themselves (id from the token); staff / admin name the patient.

    patient_id = the body's patient_id. Shared with dialysis_service (scheduling dialysis).
    """
    if caller.role == UserRole.PATIENT:
        if patient_id is not None:
            raise UnprocessableError(PATIENT_ID_NOT_ALLOWED)
        return caller.user_id
    if patient_id is None:
        raise UnprocessableError(PATIENT_ID_REQUIRED)
    return patient_id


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


def cancel_patients_future_visits(db: Session, patient_id: int) -> Sequence[Appointment]:
    """T7, deleting a patient: every booked visit of theirs that hasn't started -> cancelled,
    so the doctors' times are free again. A visit already started stays as it is.

    NOT committed here: patient_service.delete_patient commits it together with the delete.
    Returns the visits, so the caller removes them from Google Calendar AFTER the commit.
    The rows are locked (FOR UPDATE): a reschedule of one of them at the same moment waits.
    """
    visits = db.scalars(
        select(Appointment)
        .where(
            Appointment.patient_id == patient_id,
            Appointment.status == AppointmentStatus.BOOKED,
            Appointment.scheduled_at > datetime.now(HOSPITAL_TIMEZONE),
        )
        .with_for_update()
    ).all()
    for visit in visits:
        visit.status = AppointmentStatus.CANCELLED
    return visits


def complete(
    db: Session, appointment_id: int, data: AppointmentComplete, caller: AccessTokenPayload
) -> Appointment:
    """The visit's doctor (or the admin) writes the outcome.

    Any time, also before its start: a patient may be seen early, and a demo needs no waiting.
    """
    appointment = get_appointment(db, appointment_id, lock=True)
    check_is_visit_doctor(appointment, caller)
    if appointment.status != AppointmentStatus.BOOKED:
        raise ConflictError(ONLY_BOOKED_CAN_COMPLETE)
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
    """Staff / admin: any visit. Patient: own visits. Doctor: any visit with them."""
    if caller.role in (UserRole.STAFF, UserRole.ADMIN):
        return
    if caller.role == UserRole.PATIENT:
        if appointment.patient_id != caller.user_id:
            # 404, not 403: a patient is never told that another patient's visit exists.
            raise NotFoundError(APPOINTMENT_NOT_FOUND)
        return
    if appointment.doctor_id != caller.user_id:
        raise ForbiddenError(CANNOT_CHANGE_VISIT)


# ---------- shared with other services ----------


def check_day_range(first_day: date | None, last_day: date | None) -> None:
    """A ?from=&to= range: 422 if 'to' comes before 'from' (each may be left out)."""
    if first_day is not None and last_day is not None and last_day < first_day:
        raise UnprocessableError(RANGE_BACKWARDS)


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


def check_is_visit_doctor(appointment: Appointment, caller: AccessTokenPayload) -> None:
    """The visit's own doctor, or the admin (who may do anything a doctor may)."""
    if caller.role == UserRole.ADMIN:
        return
    if appointment.doctor_id != caller.user_id:
        raise ForbiddenError(NOT_YOUR_VISIT)
