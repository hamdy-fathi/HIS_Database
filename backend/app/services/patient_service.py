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
from app.schemas.patient import PatientCreate, PatientUpdate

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
    patient = get_patient(db, patient_id)
    photo_key = patient.photo_key
    db.delete(patient)  # the patients row goes with it (ON DELETE CASCADE)
    db.commit()
    if photo_key is not None:
        storage.delete_file(photo_key)  # after the commit: if the delete failed, the photo stays


def set_patient_photo(db: Session, patient_id: int, file: BinaryIO) -> User:
    """Save a new photo for the patient and remove the old one, if any."""
    patient = get_patient(db, patient_id)
    old_key = patient.photo_key
    patient.photo_key = storage.save_image(file)
    db.commit()
    if old_key is not None:
        storage.delete_file(old_key)
    return patient


def get_patient_photo_path(db: Session, patient_id: int) -> Path:
    patient = get_patient(db, patient_id)
    if patient.photo_key is None:
        raise NotFoundError(NO_PHOTO)
    path = storage.get_file_path(patient.photo_key)
    if not path.is_file():
        raise NotFoundError(NO_PHOTO)
    return path


def _select_patients() -> Select[User]:
    """SELECT users who are patients, with their patients row loaded in the same query."""
    return select(User).options(joinedload(User.patient)).where(User.role == UserRole.PATIENT)


def _copy_form_fields(user: User, data: PatientCreate) -> None:
    """Write the registration / edit form onto the users row and the patients row."""
    user.full_name = data.full_name
    user.nid = data.nid
    user.sex = data.sex
    user.birth_date = data.birth_date
    user.phone = data.phone
    user.patient.address = data.address
    user.patient.emergency_phone = data.emergency_phone
    user.patient.blood_type = data.blood_type
