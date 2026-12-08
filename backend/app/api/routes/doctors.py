"""HTTP endpoints for /doctors."""

from fastapi import APIRouter, status

from app.api.deps import AdminUser, DbSession
from app.schemas.employee import DoctorCreate, DoctorRead
from app.services import employee_service

router = APIRouter(prefix="/doctors", tags=["doctors"])


@router.post("", status_code=status.HTTP_201_CREATED)
def create_doctor(data: DoctorCreate, db: DbSession, _admin: AdminUser) -> DoctorRead:
    return DoctorRead.from_user(employee_service.create_doctor(db, data))
