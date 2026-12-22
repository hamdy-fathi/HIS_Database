"""A patient's history, one paginated list per table, newest first. Read-only.

Every function takes the patient's id; the route decides whose id it is
(T2: the signed-in patient, from the token. T6: an employee, from the URL).
Knows nothing about HTTP.
"""

from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import Session, contains_eager, joinedload

from app.core import storage
from app.core.errors import NotFoundError
from app.database.pagination import paginate
from app.models.appointment import Appointment
from app.models.dialysis import DialysisSchedule, DialysisSession
from app.models.doctor import Doctor
from app.models.doctor_decision import DoctorDecision
from app.models.operation import Operation
from app.models.patient_file import PatientFile
from app.services import dialysis_service, operation_service

FILE_NOT_FOUND = "File not found"


def list_appointments(
    db: Session, patient_id: int, page: int, page_size: int
) -> tuple[list[Appointment], int]:
    statement = (
        select(Appointment)
        .options(joinedload(Appointment.doctor).joinedload(Doctor.user))  # for the doctor's name
        .where(Appointment.patient_id == patient_id)
        .order_by(Appointment.scheduled_at.desc(), Appointment.id.desc())
    )
    return paginate(db, statement, page, page_size)


def list_decisions(
    db: Session, patient_id: int, page: int, page_size: int
) -> tuple[list[DoctorDecision], int]:
    # A decision has no patient_id: its patient is the patient of its visit (appointment).
    statement = (
        select(DoctorDecision)
        .join(DoctorDecision.appointment)
        # contains_eager: fill decision.appointment from the JOIN above, no second join.
        .options(
            contains_eager(DoctorDecision.appointment)
            .joinedload(Appointment.doctor)
            .joinedload(Doctor.user)
        )
        .where(Appointment.patient_id == patient_id)
        .order_by(DoctorDecision.created_at.desc(), DoctorDecision.id.desc())
    )
    return paginate(db, statement, page, page_size)


def list_dialysis_sessions(
    db: Session, patient_id: int, page: int, page_size: int
) -> tuple[list[DialysisSession], int]:
    statement = (
        select(DialysisSession)
        .options(joinedload(DialysisSession.doctor).joinedload(Doctor.user))
        .where(DialysisSession.patient_id == patient_id)
        .order_by(DialysisSession.session_date.desc(), DialysisSession.id.desc())
    )
    return paginate(db, statement, page, page_size)


def list_dialysis_schedules(
    db: Session, patient_id: int, page: int, page_size: int
) -> tuple[list[DialysisSchedule], int]:
    """The current schedule first, then the newest. Their sessions: list_dialysis_sessions."""
    statement = dialysis_service.select_schedules().where(DialysisSchedule.patient_id == patient_id)
    return paginate(db, statement, page, page_size)


def list_operations(
    db: Session, patient_id: int, page: int, page_size: int
) -> tuple[list[Operation], int]:
    statement = (
        operation_service.select_operations_with_names()
        .where(Operation.patient_id == patient_id)
        .order_by(Operation.scheduled_at.desc(), Operation.id.desc())
    )
    return paginate(db, statement, page, page_size)


def list_files(
    db: Session, patient_id: int, page: int, page_size: int
) -> tuple[list[PatientFile], int]:
    statement = (
        select(PatientFile)
        .options(joinedload(PatientFile.uploaded_by))  # for the uploader's name
        .where(PatientFile.patient_id == patient_id)
        .order_by(PatientFile.uploaded_at.desc(), PatientFile.id.desc())
    )
    return paginate(db, statement, page, page_size)


def get_file(db: Session, patient_id: int, file_id: int) -> tuple[PatientFile, Path]:
    """The file row and where it is on disk. 404 if missing OR another patient's file.

    The same 404 for both: the answer never tells that another patient's file exists.
    """
    patient_file = db.scalar(
        select(PatientFile).where(PatientFile.id == file_id, PatientFile.patient_id == patient_id)
    )
    if patient_file is None:
        raise NotFoundError(FILE_NOT_FOUND)
    path = storage.get_file_path(patient_file.file_path)
    if not path.is_file():
        raise NotFoundError(FILE_NOT_FOUND)
    return patient_file, path
