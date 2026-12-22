"""What every person (a users row: patient, doctor or staff) has: their details and a photo.

Shared by patient_service and employee_service, so each is written once. Knows nothing about HTTP.
"""

from pathlib import Path
from typing import BinaryIO

from sqlalchemy.orm import Session

from app.core import storage
from app.core.errors import NotFoundError
from app.models.user import User
from app.schemas.user import UserCreate


def copy_person_fields(user: User, data: UserCreate) -> None:
    """Write the form's users columns onto the users row (a new person, or an edit)."""
    user.full_name = data.full_name
    user.nid = data.nid
    user.sex = data.sex
    user.birth_date = data.birth_date
    user.phone = data.phone


def replace_photo(db: Session, user: User, file: BinaryIO) -> None:
    """Save the new photo, then delete the old file, if any.

    The old file goes only after the commit: if deleting it fails, a spare file stays behind,
    but the person never points at a photo that is gone.
    """
    old_key = user.photo_key
    user.photo_key = storage.save_image(file)
    db.commit()
    if old_key is not None:
        storage.delete_file(old_key)


def photo_file(user: User, no_photo_message: str) -> Path:
    """The photo's file on disk. 404 with `no_photo_message` if there is none."""
    if user.photo_key is None:
        raise NotFoundError(no_photo_message)
    path = storage.get_file_path(user.photo_key)
    if not path.is_file():
        raise NotFoundError(no_photo_message)
    return path
