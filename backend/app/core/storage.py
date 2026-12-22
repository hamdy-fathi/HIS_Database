"""Saves uploaded files on disk (in settings.upload_dir) and finds them again.

Pure helpers: no database, no HTTP. The database stores only the file's key (its file name).
"""

import uuid
from dataclasses import dataclass
from pathlib import Path
from typing import BinaryIO

import filetype

from app.core.config import settings
from app.core.errors import FileTooLargeError, UnsupportedFileTypeError

BYTES_PER_MB = 1024 * 1024

# Allowed types, as the file extensions filetype gives for them.
IMAGE_EXTENSIONS = frozenset({"jpg", "png", "webp"})
DOCUMENT_EXTENSIONS = IMAGE_EXTENSIONS | {"pdf"}  # a patient file: a scanned report or a photo


@dataclass(frozen=True)
class SavedFile:
    key: str  # the file's name in the upload folder
    mime_type: str  # detected from the bytes, e.g. "application/pdf"


def save_image(file: BinaryIO) -> str:
    """Check the file is a JPG, PNG or WebP within the size limit, save it, return its key."""
    saved = _save(file, IMAGE_EXTENSIONS, "The image", "a JPG, PNG or WebP file")
    return saved.key


def save_document(file: BinaryIO) -> SavedFile:
    """Check the file is a PDF, JPG, PNG or WebP within the size limit, save it."""
    return _save(file, DOCUMENT_EXTENSIONS, "The file", "a PDF, JPG, PNG or WebP file")


def get_file_path(key: str) -> Path:
    return settings.upload_dir / key


def delete_file(key: str) -> None:
    """Delete a saved file. A file that is already gone is not an error."""
    get_file_path(key).unlink(missing_ok=True)


def _save(
    file: BinaryIO, allowed_extensions: frozenset[str], subject: str, allowed_text: str
) -> SavedFile:
    """Read the file within the size limit, check its REAL type, save it under a random name.

    `subject` and `allowed_text` only build the error messages, e.g.
    "The file must be a PDF, JPG, PNG or WebP file".
    """
    data = file.read(settings.max_upload_bytes + 1)  # one byte more is enough to know it's too big
    if len(data) > settings.max_upload_bytes:
        max_mb = settings.max_upload_bytes // BYTES_PER_MB
        raise FileTooLargeError(f"{subject} must be {max_mb} MB or smaller")

    # The type comes from the file's first bytes. The file name and Content-Type come from
    # the user and can lie (virus.exe renamed to report.pdf); the bytes can't.
    detected = filetype.guess(data)
    if detected is None or detected.extension not in allowed_extensions:
        raise UnsupportedFileTypeError(f"{subject} must be {allowed_text}")

    key = f"{uuid.uuid4().hex}.{detected.extension}"  # random name: never clashes, can't be guessed
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    get_file_path(key).write_bytes(data)
    return SavedFile(key=key, mime_type=detected.mime)
