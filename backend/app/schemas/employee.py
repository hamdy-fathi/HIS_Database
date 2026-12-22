"""Request / response shapes for creating employees: doctors and staff (admin only)."""

from decimal import Decimal
from typing import Annotated, Any, Self

from pydantic import AfterValidator, BaseModel, Field, StringConstraints

from app.models.user import User, UserRole
from app.schemas.auth import Email, Password
from app.schemas.user import PersonRead, UserCreate

# Login only lower-cases the email. A NEW email must also look like one: text@text.text, no spaces.
NewEmail = Annotated[Email, StringConstraints(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")]
CENTS = Decimal("0.01")


def _to_two_decimals(value: Decimal) -> Decimal:
    """1E+3 -> 1000.00, so the response shows exactly what NUMERIC(10, 2) stores."""
    return value.quantize(CENTS)


# An amount of money that fits NUMERIC(10, 2) and is never negative. Unit: EGP.
# Used for salary (EGP / month) and price_paid (EGP per visit).
Money = Annotated[
    Decimal, Field(ge=0, max_digits=10, decimal_places=2), AfterValidator(_to_two_decimals)
]
Salary = Money  # same limits as the column NUMERIC(10, 2) + CHECK (salary >= 0)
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


class EmployeeRead(PersonRead):
    """Never contains password_hash."""

    role: UserRole
    email: str
    salary: Decimal

    @staticmethod
    def _user_fields(user: User) -> dict[str, Any]:
        """The fields stored on users + auth_accounts (the same for every employee)."""
        return {
            **PersonRead._user_fields(user),
            "role": user.role,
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


class DoctorPublicRead(BaseModel):
    """What any signed-in user may see about a doctor, to choose one for a visit.

    Never salary, nid, phone or email.
    """

    id: int
    full_name: str
    specialty: str
    bio: str | None

    @classmethod
    def from_user(cls, user: User) -> Self:
        return cls(
            id=user.id,
            full_name=user.full_name,
            specialty=user.doctor.specialty,
            bio=user.doctor.bio,
        )


class StaffRead(EmployeeRead):
    @classmethod
    def from_user(cls, user: User) -> Self:
        return cls(**cls._user_fields(user), salary=user.staff.salary)
