"""HTTP endpoints for /doctors: the public list and profiles (anyone, even a visitor), free times
(anyone signed in), a doctor's visits (the doctor; admin and staff), and the doctor's own
profile, weekly hours and Google Calendar at /doctors/me/....

What only the admin may do to a doctor (create, edit, photo, hours, calendar) is in admin.py.

Route order matters: every /me route is registered BEFORE the /{doctor_id} route of the same
shape, else "{doctor_id}" would also match the word "me" (and answer 422, "me" is not a number).
admin.py is registered after this router for the same reason."""

from typing import Annotated

from fastapi import APIRouter, Query, UploadFile, status
from fastapi.responses import FileResponse

from app.api.deps import CurrentUser, DbSession, DoctorUser, FrontDeskUser
from app.schemas.appointment import VisitsFrom, VisitStatuses, VisitsTo
from app.schemas.availability import (
    AvailabilityRead,
    AvailabilityWrite,
    BookingDay,
    FreeSlotRead,
)
from app.schemas.calendar import CalendarRead, CalendarWrite
from app.schemas.employee import DoctorProfileUpdate, DoctorPublicRead, DoctorRead
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize
from app.schemas.patient_history import AppointmentRead
from app.services import (
    appointment_service,
    availability_service,
    calendar_service,
    employee_service,
)

router = APIRouter(prefix="/doctors", tags=["doctors"])


@router.get("")
def list_doctors(
    db: DbSession,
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


# ---------- the signed-in doctor's own profile ----------


@router.get("/me")
def get_my_profile(db: DbSession, doctor: DoctorUser) -> DoctorRead:
    return DoctorRead.from_user(employee_service.get_doctor(db, doctor.user_id).user)


@router.put("/me")
def update_my_profile(data: DoctorProfileUpdate, db: DbSession, doctor: DoctorUser) -> DoctorRead:
    return DoctorRead.from_user(employee_service.update_own_profile(db, doctor.user_id, data))


@router.put("/me/photo")
def upload_my_photo(photo: UploadFile, db: DbSession, doctor: DoctorUser) -> DoctorRead:
    """Upload or replace the photo (multipart form, field name "photo")."""
    return DoctorRead.from_user(employee_service.set_doctor_photo(db, doctor.user_id, photo.file))


@router.get("/me/appointments")
def list_my_appointments(
    db: DbSession,
    doctor: DoctorUser,
    first_day: VisitsFrom = None,
    last_day: VisitsTo = None,
    statuses: VisitStatuses = None,
) -> list[AppointmentRead]:
    """The doctor's own visits, by time, for the dashboard calendar. No filter = all of them."""
    visits = appointment_service.list_visits(
        db, doctor, first_day, last_day, statuses=statuses or ()
    )
    return [AppointmentRead.from_appointment(visit) for visit in visits]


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
    return CalendarRead.from_doctor(employee_service.get_doctor(db, doctor.user_id))


@router.put("/me/calendar")
def set_my_calendar(data: CalendarWrite, db: DbSession, doctor: DoctorUser) -> CalendarRead:
    updated = calendar_service.set_calendar(db, doctor.user_id, data.calendar_id)
    return CalendarRead.from_doctor(updated)


@router.delete("/me/calendar", status_code=status.HTTP_204_NO_CONTENT)
def remove_my_calendar(db: DbSession, doctor: DoctorUser) -> None:
    calendar_service.remove_calendar(db, doctor.user_id)


# ---------- any doctor, by id (all AFTER the /me routes, see the top of this file) ----------


@router.get("/{doctor_id}")
def get_doctor_profile(doctor_id: int, db: DbSession) -> DoctorPublicRead:
    """The public profile. No sign-in needed: the home page shows the department's doctors."""
    return DoctorPublicRead.from_user(employee_service.get_doctor(db, doctor_id).user)


@router.get("/{doctor_id}/photo")
def get_doctor_photo(doctor_id: int, db: DbSession) -> FileResponse:
    """Public, like the profile it belongs to."""
    return FileResponse(employee_service.get_doctor_photo_path(db, doctor_id))


@router.get("/{doctor_id}/appointments")
def list_doctor_appointments(
    doctor_id: int,
    db: DbSession,
    caller: FrontDeskUser,
    first_day: VisitsFrom = None,
    last_day: VisitsTo = None,
    statuses: VisitStatuses = None,
) -> list[AppointmentRead]:
    """Any doctor's visits, by time (admin, staff). Same answer as the doctor's own list."""
    employee_service.get_doctor(db, doctor_id)  # 404 for an unknown doctor, not an empty list
    visits = appointment_service.list_visits(
        db, caller, first_day, last_day, doctor_id=doctor_id, statuses=statuses or ()
    )
    return [AppointmentRead.from_appointment(visit) for visit in visits]
