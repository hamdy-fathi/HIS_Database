"""Patient files (T8): an employee uploads a document (scan, report, referral) to a patient.

Upload only: files are medical history, so there is no delete. Listing and downloading are
in patient_history_service (T2 / T6). Knows nothing about HTTP.
"""

from pathlib import PureWindowsPath
from typing import BinaryIO

from sqlalchemy.orm import Session

from app.core import storage
from app.models.patient_file import FileKind, PatientFile
from app.services import patient_service

FILE_NAME_MAX_LENGTH = 255  # patient_files.original_filename is VARCHAR(255)
DEFAULT_FILE_NAME = "file"  # when the browser sent no name


def upload_file(
    db: Session,
    patient_id: int,
    uploaded_by_id: int,
    file: BinaryIO,
    original_filename: str | None,
    file_kind: FileKind,
) -> PatientFile:
    """Save the file on disk, then its patient_files row. 404 if there is no such patient.

    File first, commit second: if the commit fails, the new file is deleted again,
    so a row never points at a missing file.
    """
    patient_service.get_patient(db, patient_id)  # 404 "Patient not found"
    saved = storage.save_document(file)  # 413 too big, 415 wrong type: nothing saved yet

    patient_file = PatientFile(
        patient_id=patient_id,
        uploaded_by_id=uploaded_by_id,
        file_path=saved.key,
        file_kind=file_kind,
        original_filename=_clean_file_name(original_filename),
        mime_type=saved.mime_type,
    )
    db.add(patient_file)
    try:
        db.commit()
    except Exception:
        storage.delete_file(saved.key)
        raise
    return patient_file


def _clean_file_name(original_filename: str | None) -> str:
    """The name shown in the UI and used as the download name. Never used as a disk path.

    PureWindowsPath(...).name drops any folder part with / or \\ ("C:\\scans\\a.pdf" -> "a.pdf").
    Control characters (NUL, line breaks) are dropped: PostgreSQL refuses NUL in text (a 500).
    A name that is too long keeps its END, so the extension (".pdf") stays.
    """
    name = PureWindowsPath(original_filename or "").name
    name = "".join(character for character in name if character.isprintable()).strip()
    if not name:
        return DEFAULT_FILE_NAME
    return name[-FILE_NAME_MAX_LENGTH:]
