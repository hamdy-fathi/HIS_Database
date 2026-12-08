"""Request / response shapes for creating employees: doctors and staff (admin only)."""

from datetime import date
from decimal import Decimal
from typing import Annotated, Any, Self

from pydantic import AfterValidator, BaseModel, Field, StringConstraints

from app.core.config import PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH
from app.models.user import Sex, User, UserRole
from app.schemas.auth import Email
from app.schemas.user import UserCreate

# Login only lower-cases the email. A NEW email must also look like one: text@text.text, no spaces.
NewEmail = Annotated[Email, StringConstraints(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")]
Password = Annotated[str, Field(min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH)]
CENTS = Decimal("0.01")


def _to_two_decimals(value: Decimal) -> Decimal:
    """1E+3 -> 1000.00, so the response shows exactly what NUMERIC(10, 2) stores."""
    return value.quantize(CENTS)


# Same limits as the column NUMERIC(10, 2) + CHECK (salary >= 0). Unit: EGP / month.
Salary = Annotated[
    Decimal, Field(ge=0, max_digits=10, decimal_places=2), AfterValidator(_to_two_decimals)
]
Specialty = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
Bio = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]


# ---------- input ----------


class EmployeeCreate(UserCreate):
    """users columns + login (auth_accounts) + salary. Shared by doctors and staff."""

    email: NewEmail
    password: Password
    salary: Salary


class DoctorCreate(EmployeeCreate):
    specialty: Specialty
    bio: Bio | None = None


class StaffCreate(EmployeeCreate):
    """Staff have no columns beyond the shared ones."""


# ---------- output ----------


class EmployeeRead(BaseModel):
    """Never contains password_hash."""

    id: int
    role: UserRole
    full_name: str
    nid: str
    sex: Sex
    birth_date: date
    phone: str
    email: str
    salary: Decimal

    @staticmethod
    def _user_fields(user: User) -> dict[str, Any]:
        """The fields stored on users + auth_accounts (the same for every employee)."""
        return {
            "id": user.id,
            "role": user.role,
            "full_name": user.full_name,
            "nid": user.nid,
            "sex": user.sex,
            "birth_date": user.birth_date,
            "phone": user.phone,
            "email": user.auth_account.email,
        }


class DoctorRead(EmployeeRead):
    specialty: str
    bio: str | None

    @classmethod
    def from_user(cls, user: User) -> Self:
        return cls(
            **cls._user_fields(user),
            salary=user.doctor.salary,
            specialty=user.doctor.specialty,
            bio=user.doctor.bio,
        )


class StaffRead(EmployeeRead):
    @classmethod
    def from_user(cls, user: User) -> Self:
        return cls(**cls._user_fields(user), salary=user.staff.salary)
