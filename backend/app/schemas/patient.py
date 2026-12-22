"""Request / response shapes for /patients."""

from typing import Annotated, Self

from pydantic import StringConstraints

from app.models.patient import BloodType
from app.models.user import User
from app.schemas.user import PersonRead, Phone, UserCreate

Address = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)]


# ---------- input ----------


class PatientCreate(UserCreate):
    """users columns + the patient-only columns. The photo is uploaded separately."""

    address: Address | None = None
    emergency_phone: Phone | None = None
    blood_type: BloodType | None = None


class PatientUpdate(PatientCreate):
    """The edit form sends every field again, with the same rules as registration."""


# ---------- output ----------


class PatientRead(PersonRead):
    address: str | None
    emergency_phone: str | None
    blood_type: BloodType | None
    # Where the frontend loads the photo from (add the API address in front). None = no photo.
    photo_url: str | None

    @classmethod
    def from_user(cls, user: User, photo_path: str | None = None) -> Self:
        """photo_path: the URL that serves this photo to the caller.

        Default = the employees' URL /patients/{id}/photo. The patient's own view passes
        /patients/me/photo, because a patient can't call the employees' URL.
        """
        return cls(
            **cls._user_fields(user),
            address=user.patient.address,
            emergency_phone=user.patient.emergency_phone,
            blood_type=user.patient.blood_type,
            photo_url=_photo_url(user, photo_path or f"/patients/{user.id}/photo"),
        )


def _photo_url(user: User, photo_path: str) -> str | None:
    if not user.has_photo:
        return None
    # The key changes when the photo is replaced, so the browser never shows an old cached photo.
    return f"{photo_path}?v={user.photo_key}"
