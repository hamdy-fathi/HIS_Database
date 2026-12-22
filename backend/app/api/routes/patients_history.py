"""HTTP endpoints for /patients/{patient_id}/...: an employee (doctor, staff, admin) reads ONE
patient's history. Read-only. T6.

The same service and the same response shapes as the patient's own /patients/me/... lists;
only the patient's id comes from the URL here, not from the token.
Each route first checks that the patient exists (404 "Patient not found"), so an unknown
patient is not answered with an empty list. A deleted patient is unknown too: their history
rows no longer have a patient_id ("delete the person, keep the data").
Registered in main.py AFTER /patients/me: else "/patients/me/appointments" would match
"/patients/{patient_id}/appointments" here and fail with 422 ("me" is not a number).
"""

from fastapi import APIRouter
from fastapi.responses import FileResponse

from app.api.deps import DbSession, EmployeeUser
from app.schemas.dialysis import DialysisScheduleRead
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize, make_page
from app.schemas.patient_history import (
    AppointmentRead,
    DialysisSessionRead,
    DoctorDecisionRead,
    OperationRead,
    PatientFileRead,
)
from app.services import patient_history_service, patient_service

router = APIRouter(prefix="/patients/{patient_id}", tags=["patient history"])


@router.get("/appointments")
def list_patient_appointments(
    patient_id: int,
    db: DbSession,
    _employee: EmployeeUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[AppointmentRead]:
    patient_service.get_patient(db, patient_id)  # 404 if no such patient
    appointments, total = patient_history_service.list_appointments(db, patient_id, page, page_size)
    return make_page(appointments, total, page, page_size, AppointmentRead.from_appointment)


@router.get("/decisions")
def list_patient_decisions(
    patient_id: int,
    db: DbSession,
    _employee: EmployeeUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[DoctorDecisionRead]:
    patient_service.get_patient(db, patient_id)
    decisions, total = patient_history_service.list_decisions(db, patient_id, page, page_size)
    return make_page(decisions, total, page, page_size, DoctorDecisionRead.from_decision)


@router.get("/dialysis-schedules")
def list_patient_dialysis_schedules(
    patient_id: int,
    db: DbSession,
    _employee: EmployeeUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[DialysisScheduleRead]:
    """The current schedule first, then the older ones."""
    patient_service.get_patient(db, patient_id)
    schedules, total = patient_history_service.list_dialysis_schedules(
        db, patient_id, page, page_size
    )
    return make_page(schedules, total, page, page_size, DialysisScheduleRead.from_schedule)


@router.get("/dialysis-sessions")
def list_patient_dialysis_sessions(
    patient_id: int,
    db: DbSession,
    _employee: EmployeeUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[DialysisSessionRead]:
    patient_service.get_patient(db, patient_id)
    sessions, total = patient_history_service.list_dialysis_sessions(
        db, patient_id, page, page_size
    )
    return make_page(sessions, total, page, page_size, DialysisSessionRead.from_session)


@router.get("/operations")
def list_patient_operations(
    patient_id: int,
    db: DbSession,
    _employee: EmployeeUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[OperationRead]:
    patient_service.get_patient(db, patient_id)
    operations, total = patient_history_service.list_operations(db, patient_id, page, page_size)
    return make_page(operations, total, page, page_size, OperationRead.from_operation)


@router.get("/files")
def list_patient_files(
    patient_id: int,
    db: DbSession,
    _employee: EmployeeUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[PatientFileRead]:
    patient_service.get_patient(db, patient_id)
    files, total = patient_history_service.list_files(db, patient_id, page, page_size)
    return make_page(files, total, page, page_size, PatientFileRead.from_file)


@router.get("/files/{file_id}")
def download_patient_file(
    patient_id: int, file_id: int, db: DbSession, _employee: EmployeeUser
) -> FileResponse:
    patient_service.get_patient(db, patient_id)
    # 404 "File not found" if the file is missing OR belongs to another patient.
    patient_file, path = patient_history_service.get_file(db, patient_id, file_id)
    # filename -> "Content-Disposition: attachment": the browser downloads it, never runs it.
    return FileResponse(
        path, media_type=patient_file.mime_type, filename=patient_file.original_filename
    )
