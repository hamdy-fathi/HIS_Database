"""HTTP endpoints for /patients/me: a signed-in patient reads their OWN record. Read-only.

The patient's id always comes from the access token (PatientUser), never from the URL,
so a patient can never reach another patient's data.
Registered in main.py BEFORE the /patients router: else "/patients/me" would match
"/patients/{patient_id}" there and fail with 422 ("me" is not a number).
"""

from fastapi import APIRouter
from fastapi.responses import FileResponse

from app.api.deps import DbSession, PatientUser
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize
from app.schemas.patient import PatientRead
from app.schemas.patient_history import (
    AppointmentRead,
    DialysisSessionRead,
    DoctorDecisionRead,
    OperationRead,
    PatientFileRead,
)
from app.services import patient_history_service, patient_service

router = APIRouter(prefix="/patients/me", tags=["patient's own record"])

MY_PHOTO_PATH = "/patients/me/photo"


@router.get("")
def get_my_profile(db: DbSession, patient: PatientUser) -> PatientRead:
    return PatientRead.from_user(
        patient_service.get_patient(db, patient.user_id), photo_path=MY_PHOTO_PATH
    )


@router.get("/photo")
def get_my_photo(db: DbSession, patient: PatientUser) -> FileResponse:
    return FileResponse(patient_service.get_patient_photo_path(db, patient.user_id))


@router.get("/appointments")
def list_my_appointments(
    db: DbSession,
    patient: PatientUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[AppointmentRead]:
    appointments, total = patient_history_service.list_appointments(
        db, patient.user_id, page, page_size
    )
    return Page[AppointmentRead](
        items=[AppointmentRead.from_appointment(appointment) for appointment in appointments],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/decisions")
def list_my_decisions(
    db: DbSession,
    patient: PatientUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[DoctorDecisionRead]:
    decisions, total = patient_history_service.list_decisions(db, patient.user_id, page, page_size)
    return Page[DoctorDecisionRead](
        items=[DoctorDecisionRead.from_decision(decision) for decision in decisions],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/dialysis-sessions")
def list_my_dialysis_sessions(
    db: DbSession,
    patient: PatientUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[DialysisSessionRead]:
    sessions, total = patient_history_service.list_dialysis_sessions(
        db, patient.user_id, page, page_size
    )
    return Page[DialysisSessionRead](
        items=[DialysisSessionRead.from_session(session) for session in sessions],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/operations")
def list_my_operations(
    db: DbSession,
    patient: PatientUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[OperationRead]:
    operations, total = patient_history_service.list_operations(
        db, patient.user_id, page, page_size
    )
    return Page[OperationRead](
        items=[OperationRead.from_operation(operation) for operation in operations],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/files")
def list_my_files(
    db: DbSession,
    patient: PatientUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[PatientFileRead]:
    files, total = patient_history_service.list_files(db, patient.user_id, page, page_size)
    return Page[PatientFileRead](
        items=[PatientFileRead.from_file(patient_file) for patient_file in files],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/files/{file_id}")
def download_my_file(file_id: int, db: DbSession, patient: PatientUser) -> FileResponse:
    patient_file, path = patient_history_service.get_file(db, patient.user_id, file_id)
    # filename -> "Content-Disposition: attachment": the browser downloads it, never runs it.
    return FileResponse(
        path, media_type=patient_file.mime_type, filename=patient_file.original_filename
    )
