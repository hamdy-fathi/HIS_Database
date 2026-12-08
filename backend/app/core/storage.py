"""Saves uploaded files on disk (in settings.upload_dir) and finds them again.

Pure helpers: no database, no HTTP. The database stores only the file's key (its file name).
"""

import uuid
from pathlib import Path
from typing import BinaryIO

from app.core.config import settings
from app.core.errors import FileTooLargeError, UnsupportedFileTypeError

BYTES_PER_MB = 1024 * 1024


def save_image(file: BinaryIO) -> str:
    """Check the file is a JPG, PNG or WebP within the size limit, save it, return its key."""
    data = file.read(settings.max_upload_bytes + 1)  # one byte more is enough to know it's too big
    if len(data) > settings.max_upload_bytes:
        max_mb = settings.max_upload_bytes // BYTES_PER_MB
        raise FileTooLargeError(f"The image must be {max_mb} MB or smaller")

    extension = _image_extension(data)
    if extension is None:
        raise UnsupportedFileTypeError("The image must be a JPG, PNG or WebP file")

    key = f"{uuid.uuid4().hex}.{extension}"  # random name: never clashes, can't be guessed
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    get_file_path(key).write_bytes(data)
    return key


def get_file_path(key: str) -> Path:
    return settings.upload_dir / key


def delete_file(key: str) -> None:
    """Delete a saved file. A file that is already gone is not an error."""
    get_file_path(key).unlink(missing_ok=True)


def _image_extension(data: bytes) -> str | None:
    """Detect the image type from the file's first bytes.

    The file name and Content-Type come from the user and can lie; the bytes can't.
    """
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None
