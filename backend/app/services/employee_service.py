"""Employee accounts (doctors and staff): create, list, view and edit them; doctors' photos.

The route already checked the caller's role. Knows nothing about HTTP.
Each employee is saved in ONE transaction: users + auth_accounts + doctors/staff, all or none.
"""

from pathlib import Path
from typing import BinaryIO

from sqlalchemy import select
from sqlalchemy.orm import Session, contains_eager, joinedload

from app.core.errors import NotFoundError
from app.core.security import hash_password
from app.database.pagination import paginate
from app.database.session import commit_or_raise_conflict
from app.models.auth import AuthAccount
from app.models.doctor import Doctor
from app.models.staff import Staff
from app.models.user import User, UserRole
from app.schemas.employee import (
    DoctorCreate,
    DoctorProfileUpdate,
    DoctorUpdate,
    EmployeeCreate,
    EmployeeUpdate,
    StaffCreate,
    StaffUpdate,
)
from app.services import person_service

DOCTOR_NOT_FOUND = "Doctor not found"
NO_DOCTOR_PHOTO = "This doctor has no photo"
STAFF_NOT_FOUND = "Staff member not found"


def create_doctor(db: Session, data: DoctorCreate) -> User:
    user = _new_employee(data, UserRole.DOCTOR)
    user.doctor = Doctor(specialty=data.specialty, bio=data.bio, salary=data.salary)
    return _save(db, user)


def create_staff(db: Session, data: StaffCreate) -> User:
    user = _new_employee(data, UserRole.STAFF)
    user.staff = Staff(salary=data.salary)
    return _save(db, user)


def list_doctors(db: Session, page: int, page_size: int) -> tuple[list[User], int]:
    """One page of doctors, by name. Any signed-in user may see it (to choose a doctor)."""
    statement = (
        select(User)
        .join(User.doctor)
        .options(contains_eager(User.doctor))  # fill user.doctor from the JOIN above
        .order_by(User.full_name, User.id)
    )
    return paginate(db, statement, page, page_size)


def get_doctor(db: Session, doctor_id: int) -> Doctor:
    """The doctors row, or 404. Its .user has the name, photo and login."""
    doctor = db.get(Doctor, doctor_id)
    if doctor is None:
        raise NotFoundError(DOCTOR_NOT_FOUND)
    return doctor


def update_doctor(db: Session, doctor_id: int, data: DoctorUpdate) -> User:
    """The admin edits everything but the password. Taken national ID or email -> 409."""
    user = get_doctor(db, doctor_id).user
    _copy_employee_fields(user, data)
    user.doctor.salary = data.salary
    user.doctor.specialty = data.specialty
    user.doctor.bio = data.bio
    commit_or_raise_conflict(db)
    return user


def update_own_profile(db: Session, doctor_id: int, data: DoctorProfileUpdate) -> User:
    """The doctor edits their phone and bio. Nothing unique changes, so no 409 is possible."""
    user = get_doctor(db, doctor_id).user
    user.phone = data.phone
    user.doctor.bio = data.bio
    db.commit()
    return user


def set_doctor_photo(db: Session, doctor_id: int, file: BinaryIO) -> User:
    user = get_doctor(db, doctor_id).user
    person_service.replace_photo(db, user, file)
    return user


def get_doctor_photo_path(db: Session, doctor_id: int) -> Path:
    return person_service.photo_file(get_doctor(db, doctor_id).user, NO_DOCTOR_PHOTO)


def list_staff_members(db: Session, page: int, page_size: int) -> tuple[list[User], int]:
    """One page of admins and staff: admins first, then by name. Doctors have their own list."""
    statement = (
        select(User)
        .options(joinedload(User.auth_account))  # for the email, in the same query
        .where(User.role.in_((UserRole.ADMIN, UserRole.STAFF)))
        # "admin" < "staff" alphabetically: admins come first.
        .order_by(User.role, User.full_name, User.id)
    )
    return paginate(db, statement, page, page_size)


def get_staff(db: Session, staff_id: int) -> User:
    """A staff member's users row, or 404. Admins have no staff row (no salary): 404 too."""
    staff = db.get(Staff, staff_id)
    if staff is None:
        raise NotFoundError(STAFF_NOT_FOUND)
    return staff.user


def update_staff(db: Session, staff_id: int, data: StaffUpdate) -> User:
    """The admin edits everything but the password. Taken national ID or email -> 409."""
    user = get_staff(db, staff_id)
    _copy_employee_fields(user, data)
    user.staff.salary = data.salary
    commit_or_raise_conflict(db)
    return user


def _copy_employee_fields(user: User, data: EmployeeUpdate) -> None:
    """The fields every employee has: the users columns + the login email (not the salary,
    which lives on the doctors / staff row)."""
    person_service.copy_person_fields(user, data)
    user.auth_account.email = data.email  # already stripped + lower-cased by the schema


def _new_employee(data: EmployeeCreate, role: UserRole) -> User:
    """Build (not save) the users row + its auth_accounts row."""
    user = User(role=role)
    person_service.copy_person_fields(user, data)
    # data.email is already stripped + lower-cased by the schema.
    user.auth_account = AuthAccount(email=data.email, password_hash=hash_password(data.password))
    return user


def _save(db: Session, user: User) -> User:
    """Insert the user and its child rows (cascade). Duplicate nid or email -> 409."""
    db.add(user)
    commit_or_raise_conflict(db)
    return user
