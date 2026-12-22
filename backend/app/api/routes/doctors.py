"""HTTP endpoints for /doctors: create (admin), list + free times (anyone signed in),
a doctor's weekly hours and the Google Calendar their visits are copied into.
Hours and calendar have two doors: /doctors/me/... for the doctor (id from the token),
and /doctors/{doctor_id}/... for the admin, who may manage any doctor."""

from typing import Annotated

from fastapi import APIRouter, Query, status

from app.api.deps import AdminUser, CurrentUser, DbSession, DoctorUser
from app.schemas.availability import (
    AvailabilityRead,
    AvailabilityWrite,
    BookingDay,
    FreeSlotRead,
)
from app.schemas.calendar import CalendarRead, CalendarWrite
from app.schemas.employee import DoctorCreate, DoctorPublicRead, DoctorRead
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize
from app.services import availability_service, calendar_service, employee_service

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


@router.get("/me/calendar")
def get_my_calendar(db: DbSession, doctor: DoctorUser) -> CalendarRead:
    return CalendarRead.from_doctor(availability_service.get_doctor(db, doctor.user_id))


@router.put("/me/calendar")
def set_my_calendar(data: CalendarWrite, db: DbSession, doctor: DoctorUser) -> CalendarRead:
    updated = calendar_service.set_calendar(db, doctor.user_id, data.calendar_id)
    return CalendarRead.from_doctor(updated)


@router.delete("/me/calendar", status_code=status.HTTP_204_NO_CONTENT)
def remove_my_calendar(db: DbSession, doctor: DoctorUser) -> None:
    calendar_service.remove_calendar(db, doctor.user_id)


# The admin sets any doctor's calendar. Must stay AFTER the /me/calendar routes: here
# "{doctor_id}" would also match the word "me" (and answer 422, "me" is not a number).
@router.get("/{doctor_id}/calendar")
def get_doctor_calendar(doctor_id: int, db: DbSession, _admin: AdminUser) -> CalendarRead:
    return CalendarRead.from_doctor(availability_service.get_doctor(db, doctor_id))


@router.put("/{doctor_id}/calendar")
def set_doctor_calendar(
    doctor_id: int, data: CalendarWrite, db: DbSession, _admin: AdminUser
) -> CalendarRead:
    updated = calendar_service.set_calendar(db, doctor_id, data.calendar_id)
    return CalendarRead.from_doctor(updated)


@router.delete("/{doctor_id}/calendar", status_code=status.HTTP_204_NO_CONTENT)
def remove_doctor_calendar(doctor_id: int, db: DbSession, _admin: AdminUser) -> None:
    calendar_service.remove_calendar(db, doctor_id)


# The admin manages any doctor's weekly hours: the same rules as the doctor's own routes above.
# Also AFTER the /me/availability routes, for the same reason as the calendar routes.
@router.get("/{doctor_id}/availability")
def list_doctor_hours(doctor_id: int, db: DbSession, _admin: AdminUser) -> list[AvailabilityRead]:
    windows = availability_service.list_hours(db, doctor_id)
    return [AvailabilityRead.from_availability(window) for window in windows]


@router.post("/{doctor_id}/availability", status_code=status.HTTP_201_CREATED)
def add_doctor_hours(
    doctor_id: int, data: AvailabilityWrite, db: DbSession, _admin: AdminUser
) -> AvailabilityRead:
    window = availability_service.add_hours(db, doctor_id, data)
    return AvailabilityRead.from_availability(window)


@router.put("/{doctor_id}/availability/{hours_id}")
def update_doctor_hours(
    doctor_id: int, hours_id: int, data: AvailabilityWrite, db: DbSession, _admin: AdminUser
) -> AvailabilityRead:
    window = availability_service.update_hours(db, doctor_id, hours_id, data)
    return AvailabilityRead.from_availability(window)


@router.delete("/{doctor_id}/availability/{hours_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_doctor_hours(doctor_id: int, hours_id: int, db: DbSession, _admin: AdminUser) -> None:
    availability_service.delete_hours(db, doctor_id, hours_id)
