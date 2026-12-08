"""HTTP endpoints for /patients. Every endpoint needs a signed-in admin, doctor or staff member."""

from typing import Annotated

from fastapi import APIRouter, Query, UploadFile, status
from fastapi.responses import FileResponse

from app.api.deps import DbSession, EmployeeUser
from app.schemas.page import Page
from app.schemas.patient import PatientCreate, PatientRead, PatientUpdate
from app.services import patient_service

router = APIRouter(prefix="/patients", tags=["patients"])

DEFAULT_PAGE_SIZE = 10
MAX_PAGE_SIZE = 100


@router.post("", status_code=status.HTTP_201_CREATED)
def create_patient(data: PatientCreate, db: DbSession, employee: EmployeeUser) -> PatientRead:
    # registered_by comes from the access token, never from the request body.
    patient = patient_service.create_patient(db, data, registered_by_id=employee.user_id)
    return PatientRead.from_user(patient)


@router.get("")
def list_patients(
    db: DbSession,
    _employee: EmployeeUser,
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=MAX_PAGE_SIZE)] = DEFAULT_PAGE_SIZE,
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
