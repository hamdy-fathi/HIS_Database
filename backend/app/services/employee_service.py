"""Create employee accounts: doctors and staff.

The route already checked that the caller is an admin. Knows nothing about HTTP.
Each employee is saved in ONE transaction: users + auth_accounts + doctors/staff, all or none.
"""

from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.database.session import commit_or_raise_conflict
from app.models.auth import AuthAccount
from app.models.doctor import Doctor
from app.models.staff import Staff
from app.models.user import User, UserRole
from app.schemas.employee import DoctorCreate, EmployeeCreate, StaffCreate


def create_doctor(db: Session, data: DoctorCreate) -> User:
    user = _new_employee(data, UserRole.DOCTOR)
    user.doctor = Doctor(specialty=data.specialty, bio=data.bio, salary=data.salary)
    return _save(db, user)


def create_staff(db: Session, data: StaffCreate) -> User:
    user = _new_employee(data, UserRole.STAFF)
    user.staff = Staff(salary=data.salary)
    return _save(db, user)


def _new_employee(data: EmployeeCreate, role: UserRole) -> User:
    """Build (not save) the users row + its auth_accounts row."""
    user = User(
        role=role,
        full_name=data.full_name,
        nid=data.nid,
        sex=data.sex,
        birth_date=data.birth_date,
        phone=data.phone,
    )
    # data.email is already stripped + lower-cased by the schema.
    user.auth_account = AuthAccount(email=data.email, password_hash=hash_password(data.password))
    return user


def _save(db: Session, user: User) -> User:
    """Insert the user and its child rows (cascade). Duplicate nid or email -> 409."""
    db.add(user)
    commit_or_raise_conflict(db)
    return user
