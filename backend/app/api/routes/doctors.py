"""HTTP endpoints for /doctors: create (admin), list + free times (anyone signed in),
and /doctors/me/availability: a doctor manages his OWN weekly hours (id from the token)."""

from typing import Annotated

from fastapi import APIRouter, Query, status

from app.api.deps import AdminUser, CurrentUser, DbSession, DoctorUser
from app.schemas.availability import (
    AvailabilityRead,
    AvailabilityWrite,
    BookingDay,
    FreeSlotRead,
)
from app.schemas.employee import DoctorCreate, DoctorPublicRead, DoctorRead
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize
from app.services import availability_service, employee_service

router = APIRouter(prefix="/doctors", tags=["doctors"])


@router.post("", status_code=status.HTTP_201_CREATED)
def create_doctor(data: DoctorCreate, db: DbSession, _admin: AdminUser) -> DoctorRead:
    return DoctorRead.from_user(employee_service.create_doctor(db, data))


@router.get("")
def list_doctors(
    db: DbSession,
    _user: CurrentUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[DoctorPublicRead]:
    doctors, total = employee_service.list_doctors(db, page, page_size)
    return Page[DoctorPublicRead](
        items=[DoctorPublicRead.from_user(doctor) for doctor in doctors],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{doctor_id}/free-times")
def list_free_times(
    doctor_id: int,
    day: Annotated[BookingDay, Query(alias="date")],  # ?date=2027-03-01, a hospital (Cairo) date
    db: DbSession,
    _user: CurrentUser,
) -> list[FreeSlotRead]:
    slots = availability_service.list_free_slots(db, doctor_id, day)
    return [FreeSlotRead(starts_at=starts_at, ends_at=ends_at) for starts_at, ends_at in slots]


# ---------- the signed-in doctor's own hours ----------


@router.get("/me/availability")
def list_my_hours(db: DbSession, doctor: DoctorUser) -> list[AvailabilityRead]:
    windows = availability_service.list_hours(db, doctor.user_id)
    return [AvailabilityRead.from_availability(window) for window in windows]


@router.post("/me/availability", status_code=status.HTTP_201_CREATED)
def add_my_hours(data: AvailabilityWrite, db: DbSession, doctor: DoctorUser) -> AvailabilityRead:
    window = availability_service.add_hours(db, doctor.user_id, data)
    return AvailabilityRead.from_availability(window)


@router.put("/me/availability/{hours_id}")
def update_my_hours(
    hours_id: int, data: AvailabilityWrite, db: DbSession, doctor: DoctorUser
) -> AvailabilityRead:
    window = availability_service.update_hours(db, doctor.user_id, hours_id, data)
    return AvailabilityRead.from_availability(window)


@router.delete("/me/availability/{hours_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_my_hours(hours_id: int, db: DbSession, doctor: DoctorUser) -> None:
    availability_service.delete_hours(db, doctor.user_id, hours_id)
