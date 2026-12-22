"""Request / response shapes for employees: doctors and staff.

The admin creates and edits them. A doctor edits a small part of their own profile.
"""

from decimal import Decimal
from typing import Annotated, Any, Self

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StringConstraints

from app.models.user import User, UserRole
from app.schemas.auth import Email, Password
from app.schemas.user import PersonRead, Phone, UserCreate, photo_url_for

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


class EmployeeUpdate(UserCreate):
    """What the admin may edit on any employee: users columns + login email + salary.

    No password: it is chosen when the account is created, and changed only by its owner.
    """

    email: NewEmail
    salary: Salary


class EmployeeCreate(EmployeeUpdate):
    """EmployeeUpdate + the first password. Shared by doctors and staff."""

    password: Password


class DoctorUpdate(EmployeeUpdate):
    """The admin's edit form: every field again, with the same rules as creating."""

    specialty: Specialty
    bio: Bio | None = None


class DoctorCreate(DoctorUpdate, EmployeeCreate):
    """Every DoctorUpdate field + the first password."""


class DoctorProfileUpdate(BaseModel):
    """What a doctor may change in their own profile.

    Name, national ID, specialty and salary are hospital records: only the admin edits them.
    """

    model_config = ConfigDict(extra="forbid")  # e.g. "salary" -> 422

    phone: Phone
    bio: Bio | None = None


class StaffUpdate(EmployeeUpdate):
    """The admin's edit form for staff: every field again (staff have no columns of their own)."""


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
    """The full record: for the admin, and for the doctor about themselves."""

    specialty: str
    bio: str | None
    photo_url: str | None  # None = no photo

    @classmethod
    def from_user(cls, user: User) -> Self:
        return cls(
            **cls._user_fields(user),
            salary=user.doctor.salary,
            specialty=user.doctor.specialty,
            bio=user.doctor.bio,
            photo_url=_doctor_photo_url(user),
        )


class DoctorPublicRead(BaseModel):
    """The public profile: what anyone, even a visitor, may see to choose a doctor.

    Never salary, nid, phone or email.
    """

    id: int
    full_name: str
    specialty: str
    bio: str | None
    photo_url: str | None  # None = no photo

    @classmethod
    def from_user(cls, user: User) -> Self:
        return cls(
            id=user.id,
            full_name=user.full_name,
            specialty=user.doctor.specialty,
            bio=user.doctor.bio,
            photo_url=_doctor_photo_url(user),
        )


def _doctor_photo_url(user: User) -> str | None:
    """Everyone loads a doctor's photo from the same public URL."""
    return photo_url_for(user, f"/doctors/{user.id}/photo")


class StaffMemberRead(BaseModel):
    """A row of the admin's staff list: admins and staff (doctors have their own list)."""

    id: int
    role: UserRole  # admin or staff
    full_name: str
    email: str
    phone: str

    @classmethod
    def from_user(cls, user: User) -> Self:
        return cls(
            id=user.id,
            role=user.role,
            full_name=user.full_name,
            email=user.auth_account.email,
            phone=user.phone,
        )


class StaffRead(EmployeeRead):
    @classmethod
    def from_user(cls, user: User) -> Self:
        return cls(**cls._user_fields(user), salary=user.staff.salary)
