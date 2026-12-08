"""HTTP endpoints for /staff."""

from fastapi import APIRouter, status

from app.api.deps import AdminUser, DbSession
from app.schemas.employee import StaffCreate, StaffRead
from app.services import employee_service

router = APIRouter(prefix="/staff", tags=["staff"])


@router.post("", status_code=status.HTTP_201_CREATED)
def create_staff(data: StaffCreate, db: DbSession, _admin: AdminUser) -> StaffRead:
    return StaffRead.from_user(employee_service.create_staff(db, data))
