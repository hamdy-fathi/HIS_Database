"""Request / response shapes for /patients."""

from typing import Annotated, Self

from pydantic import BaseModel, ConfigDict, StringConstraints

from app.models.patient import BloodType
from app.models.user import User
from app.schemas.user import PersonRead, Phone, UserCreate, photo_url_for

Address = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)]


# ---------- input ----------


class PatientCreate(UserCreate):
    """users columns + the patient-only columns. The photo is uploaded separately."""

    address: Address | None = None
    emergency_phone: Phone | None = None
    blood_type: BloodType | None = None


class PatientUpdate(PatientCreate):
    """The edit form sends every field again, with the same rules as registration."""


class PatientProfileUpdate(BaseModel):
    """What a patient may change about themselves: how to reach them. Every field is sent again;
    an optional one left out is cleared.

    Name, national ID, sex, birth date and blood type are hospital records: reception edits them.
    """

    model_config = ConfigDict(extra="forbid")  # e.g. "blood_type" -> 422

    phone: Phone
    address: Address | None = None
    emergency_phone: Phone | None = None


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
            photo_url=photo_url_for(user, photo_path or f"/patients/{user.id}/photo"),
        )
