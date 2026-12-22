"""Input rules and output fields for the columns of the `users` table.

Shared by every kind of person (patients, doctors, staff), so each rule is written once.
"""

import re
from datetime import date
from typing import Annotated, Any

from pydantic import AfterValidator, BaseModel, BeforeValidator, ConfigDict, StringConstraints

from app.models.user import Sex, User

OLDEST_BIRTH_DATE = date(1900, 1, 1)  # same limit as the users CHECK constraint


def _normalize_phone(value: Any) -> Any:
    """Remove spaces, dashes and parentheses: "010 1234-5678" -> "01012345678"."""
    if isinstance(value, str):
        return re.sub(r"[\s\-()]", "", value)
    return value


def _validate_birth_date(value: date) -> date:
    if value > date.today():
        raise ValueError("Birth date cannot be in the future")
    if value < OLDEST_BIRTH_DATE:
        raise ValueError("Birth date must be on or after 1900-01-01")
    return value


FullName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=150)]
NationalId = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[0-9]{14}$")]
Phone = Annotated[
    str,
    BeforeValidator(_normalize_phone),  # runs first, then the pattern is checked
    StringConstraints(pattern=r"^\+?[0-9]{7,15}$"),
]
BirthDate = Annotated[date, AfterValidator(_validate_birth_date)]


class UserCreate(BaseModel):
    """The `users` columns every new person must have."""

    model_config = ConfigDict(extra="forbid")  # unknown fields (e.g. "role", "id") -> 422

    full_name: FullName
    nid: NationalId
    sex: Sex
    birth_date: BirthDate
    phone: Phone


class PersonRead(BaseModel):
    """The `users` columns every response shows. PatientRead and EmployeeRead extend it."""

    id: int
    full_name: str
    nid: str
    sex: Sex
    birth_date: date
    phone: str

    @staticmethod
    def _user_fields(user: User) -> dict[str, Any]:
        return {
            "id": user.id,
            "full_name": user.full_name,
            "nid": user.nid,
            "sex": user.sex,
            "birth_date": user.birth_date,
            "phone": user.phone,
        }


def photo_url_for(user: User, photo_path: str) -> str | None:
    """Where the frontend loads this person's photo from (add the API address in front).

    None = no photo. The key changes when the photo is replaced, so the ?v= part makes the
    browser load the new photo instead of showing an old cached one.
    """
    if not user.has_photo:
        return None
    return f"{photo_path}?v={user.photo_key}"
