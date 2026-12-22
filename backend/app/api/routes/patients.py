"""HTTP endpoints for /patients. Every endpoint needs a signed-in admin, doctor or staff member;
a patient's login is the front desk's (admin, staff)."""

from typing import Annotated

from fastapi import APIRouter, Form, UploadFile, status
from fastapi.responses import FileResponse

from app.api.deps import DbSession, EmployeeUser, FrontDeskUser
from app.models.patient_file import FileKind
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize
from app.schemas.patient import PatientCreate, PatientRead, PatientUpdate
from app.schemas.patient_account import PatientLoginCreate, PatientLoginRead
from app.schemas.patient_history import PatientFileRead
from app.services import patient_account_service, patient_file_service, patient_service

router = APIRouter(prefix="/patients", tags=["patients"])


@router.post("", status_code=status.HTTP_201_CREATED)
def create_patient(data: PatientCreate, db: DbSession, employee: EmployeeUser) -> PatientRead:
    # registered_by comes from the access token, never from the request body.
    patient = patient_service.create_patient(db, data, registered_by_id=employee.user_id)
    return PatientRead.from_user(patient)


@router.get("")
def list_patients(
    db: DbSession,
    _employee: EmployeeUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[PatientRead]:
    patients, total = patient_service.list_patients(db, page, page_size)
    return Page[PatientRead](
        items=[PatientRead.from_user(patient) for patient in patients],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{patient_id}")
def get_patient(patient_id: int, db: DbSession, _employee: EmployeeUser) -> PatientRead:
    return PatientRead.from_user(patient_service.get_patient(db, patient_id))


@router.put("/{patient_id}")
def update_patient(
    patient_id: int, data: PatientUpdate, db: DbSession, _employee: EmployeeUser
) -> PatientRead:
    return PatientRead.from_user(patient_service.update_patient(db, patient_id, data))


@router.delete("/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_patient(patient_id: int, db: DbSession, _employee: EmployeeUser) -> None:
    patient_service.delete_patient(db, patient_id)


@router.put("/{patient_id}/photo")
def upload_patient_photo(
    patient_id: int, photo: UploadFile, db: DbSession, _employee: EmployeeUser
) -> PatientRead:
    """Upload or replace the photo (multipart form, field name "photo")."""
    patient = patient_service.set_patient_photo(db, patient_id, photo.file)
    return PatientRead.from_user(patient)


@router.get("/{patient_id}/photo")
def get_patient_photo(patient_id: int, db: DbSession, _employee: EmployeeUser) -> FileResponse:
    return FileResponse(patient_service.get_patient_photo_path(db, patient_id))


@router.post("/{patient_id}/files", status_code=status.HTTP_201_CREATED)
def upload_patient_file(
    patient_id: int,
    file: UploadFile,
    file_kind: Annotated[FileKind, Form()],
    db: DbSession,
    employee: EmployeeUser,
) -> PatientFileRead:
    """Add a document to the patient's record (multipart form: fields "file" and "file_kind").

    PDF, JPG, PNG or WebP only. List and download: GET /patients/{patient_id}/files (T6).
    """
    patient_file = patient_file_service.upload_file(
        db,
        patient_id,
        uploaded_by_id=employee.user_id,  # from the access token, never from the form
        file=file.file,
        original_filename=file.filename,
        file_kind=file_kind,
    )
    return PatientFileRead.from_file(patient_file)


@router.delete("/{patient_id}/files/{file_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_patient_file(
    patient_id: int, file_id: int, db: DbSession, _employee: EmployeeUser
) -> None:
    patient_file_service.delete_file(db, patient_id, file_id)


# ---------- the patient's login, made by the front desk ----------


@router.get("/{patient_id}/account")
def get_patient_login(patient_id: int, db: DbSession, _desk: FrontDeskUser) -> PatientLoginRead:
    return PatientLoginRead(email=patient_account_service.get_login_email(db, patient_id))


@router.post("/{patient_id}/account", status_code=status.HTTP_201_CREATED)
def create_patient_login(
    patient_id: int, data: PatientLoginCreate, db: DbSession, _desk: FrontDeskUser
) -> PatientLoginRead:
    """Give a patient on file a login (the patient is at the desk, so no phone code)."""
    account = patient_account_service.create_login_for_patient(db, patient_id, data)
    return PatientLoginRead(email=account.email)
