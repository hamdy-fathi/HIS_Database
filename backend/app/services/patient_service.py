"""Patient records: register, list, view, edit, delete, and the patient's photo.

The route already checked who the caller is (an employee, or the patient for their own record).
Knows nothing about HTTP.
A patient is a `users` row (role = patient) + its `patients` row, always saved together.
"""

from pathlib import Path
from typing import BinaryIO

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, joinedload

from app.core import storage
from app.core.errors import NotFoundError
from app.database.session import commit_or_raise_conflict
from app.models.patient import Patient
from app.models.user import User, UserRole
from app.schemas.patient import PatientCreate, PatientProfileUpdate, PatientUpdate
from app.services import (
    appointment_service,
    calendar_service,
    dialysis_service,
    operation_service,
    person_service,
)

PATIENT_NOT_FOUND = "Patient not found"
NO_PHOTO = "This patient has no photo"


def create_patient(db: Session, data: PatientCreate, registered_by_id: int) -> User:
    user = build_patient(data, registered_by_id)
    db.add(user)  # cascade also adds the patients row
    commit_or_raise_conflict(db)  # duplicate national ID -> 409
    return user


def build_patient(data: PatientCreate, registered_by_id: int | None) -> User:
    """Build (not save) the users row + its patients row.

    registered_by_id is None when the patient signed up alone (no employee registered them).
    """
    user = User(role=UserRole.PATIENT)
    user.patient = Patient(registered_by_id=registered_by_id)
    _copy_form_fields(user, data)
    return user


def list_patients(db: Session, page: int, page_size: int) -> tuple[list[User], int]:
    """Return one page of patients (newest first) and the total number of patients."""
    total = db.scalar(select(func.count()).select_from(User).where(User.role == UserRole.PATIENT))
    patients = db.scalars(
        _select_patients().order_by(User.id.desc()).offset((page - 1) * page_size).limit(page_size)
    ).all()
    return list(patients), total or 0


def get_patient(db: Session, patient_id: int) -> User:
    patient = db.scalar(_select_patients().where(User.id == patient_id))
    if patient is None:
        raise NotFoundError(PATIENT_NOT_FOUND)
    return patient


def update_patient(db: Session, patient_id: int, data: PatientUpdate) -> User:
    patient = get_patient(db, patient_id)
    _copy_form_fields(patient, data)
    commit_or_raise_conflict(db)  # national ID taken by someone else -> 409
    return patient


def delete_patient(db: Session, patient_id: int) -> None:
    """T7: delete the person, keep the data (plan 4.5). All in ONE transaction:

    1. lock the patient row (404 if none);
    2. cancel what hasn't started: booked visits, dialysis sessions (+ end the schedules),
       scheduled operations, so the doctors' times are free again;
    3. delete the users row. The DB removes the patients row, login and tokens (CASCADE) and
       empties patient_id in every history row (SET NULL): the history stays, nameless.
    After the commit: remove the cancelled visits from Google Calendar and delete the photo,
    so a disk or Google problem never undoes the delete.

    Why lock first: a booking for this patient that commits while we wait for the lock is seen
    by the cancel statements below (they run after the lock), so it is cancelled too. A booking
    that comes after the lock waits for this delete, then fails (accepted rare 500, B14).
    """
    _lock_patient(db, patient_id)
    patient = get_patient(db, patient_id)
    cancelled_visits = appointment_service.cancel_patients_future_visits(db, patient_id)
    dialysis_service.cancel_patients_future_sessions(db, patient_id)
    operation_service.cancel_patients_future_operations(db, patient_id)
    photo_key = patient.photo_key
    db.delete(patient)
    db.commit()
    # Calendar first: it logs its own Google errors, so a disk error on the photo below
    # can't leave the doctors' calendars with events of cancelled visits.
    for visit in cancelled_visits:
        calendar_service.remove_visit_from_calendar(db, visit)
    if photo_key is not None:
        storage.delete_file(photo_key)  # after the commit: if the delete failed, the photo stays


def update_own_profile(db: Session, patient_id: int, data: PatientProfileUpdate) -> User:
    """The patient edits how to reach them. Nothing unique changes, so no 409 is possible."""
    patient = get_patient(db, patient_id)
    patient.phone = data.phone
    patient.patient.address = data.address
    patient.patient.emergency_phone = data.emergency_phone
    db.commit()
    return patient


def set_patient_photo(db: Session, patient_id: int, file: BinaryIO) -> User:
    """Save a new photo for the patient and remove the old one, if any."""
    patient = get_patient(db, patient_id)
    person_service.replace_photo(db, patient, file)
    return patient


def get_patient_photo_path(db: Session, patient_id: int) -> Path:
    return person_service.photo_file(get_patient(db, patient_id), NO_PHOTO)


def _lock_patient(db: Session, patient_id: int) -> None:
    """SELECT ... FOR UPDATE on the patients row. 404 if there is no such patient.

    The patients row (not users): every history table points at patients.user_id, so an INSERT
    of a booking for this patient needs a small "FOR KEY SHARE" lock on THIS row, and waits.
    """
    locked = db.scalar(select(Patient).where(Patient.user_id == patient_id).with_for_update())
    if locked is None:
        raise NotFoundError(PATIENT_NOT_FOUND)


def _select_patients() -> Select[User]:
    """SELECT users who are patients, with their patients row loaded in the same query."""
    return select(User).options(joinedload(User.patient)).where(User.role == UserRole.PATIENT)


def _copy_form_fields(user: User, data: PatientCreate) -> None:
    """Write the registration / edit form onto the users row and the patients row."""
    person_service.copy_person_fields(user, data)
    user.patient.address = data.address
    user.patient.emergency_phone = data.emergency_phone
    user.patient.blood_type = data.blood_type
