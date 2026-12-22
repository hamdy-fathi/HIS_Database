"""HTTP endpoints for /patients/me: a signed-in patient reads their OWN record, and keeps their
contact details and photo up to date (the rest is reception's: PUT /patients/{id}).

The patient's id always comes from the access token (PatientUser), never from the URL,
so a patient can never reach another patient's data.
Registered in main.py BEFORE the /patients router: else "/patients/me" would match
"/patients/{patient_id}" there and fail with 422 ("me" is not a number).
"""

from fastapi import APIRouter, UploadFile
from fastapi.responses import FileResponse

from app.api.deps import DbSession, PatientUser
from app.schemas.dialysis import DialysisScheduleRead
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize, make_page
from app.schemas.patient import PatientProfileUpdate, PatientRead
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


@router.put("")
def update_my_profile(
    data: PatientProfileUpdate, db: DbSession, patient: PatientUser
) -> PatientRead:
    """Phone, address and emergency phone. Any other field (e.g. "full_name") -> 422."""
    updated = patient_service.update_own_profile(db, patient.user_id, data)
    return PatientRead.from_user(updated, photo_path=MY_PHOTO_PATH)


@router.put("/photo")
def upload_my_photo(photo: UploadFile, db: DbSession, patient: PatientUser) -> PatientRead:
    """Upload or replace the photo (multipart form, field name "photo")."""
    updated = patient_service.set_patient_photo(db, patient.user_id, photo.file)
    return PatientRead.from_user(updated, photo_path=MY_PHOTO_PATH)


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
    return make_page(appointments, total, page, page_size, AppointmentRead.from_appointment)


@router.get("/decisions")
def list_my_decisions(
    db: DbSession,
    patient: PatientUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[DoctorDecisionRead]:
    decisions, total = patient_history_service.list_decisions(db, patient.user_id, page, page_size)
    return make_page(decisions, total, page, page_size, DoctorDecisionRead.from_decision)


@router.get("/dialysis-schedules")
def list_my_dialysis_schedules(
    db: DbSession,
    patient: PatientUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[DialysisScheduleRead]:
    """The current schedule first. A new one: POST /dialysis-schedules from a dialysis decision."""
    schedules, total = patient_history_service.list_dialysis_schedules(
        db, patient.user_id, page, page_size
    )
    return make_page(schedules, total, page, page_size, DialysisScheduleRead.from_schedule)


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
    return make_page(sessions, total, page, page_size, DialysisSessionRead.from_session)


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
    return make_page(operations, total, page, page_size, OperationRead.from_operation)


@router.get("/files")
def list_my_files(
    db: DbSession,
    patient: PatientUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[PatientFileRead]:
    files, total = patient_history_service.list_files(db, patient.user_id, page, page_size)
    return make_page(files, total, page, page_size, PatientFileRead.from_file)


@router.get("/files/{file_id}")
def download_my_file(file_id: int, db: DbSession, patient: PatientUser) -> FileResponse:
    patient_file, path = patient_history_service.get_file(db, patient.user_id, file_id)
    # filename -> "Content-Disposition: attachment": the browser downloads it, never runs it.
    return FileResponse(
        path, media_type=patient_file.mime_type, filename=patient_file.original_filename
    )
