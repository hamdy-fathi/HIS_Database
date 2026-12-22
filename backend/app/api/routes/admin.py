"""HTTP endpoints only the admin may call, in one place (the "admin" group in /docs).

The URLs stay under the thing they change (/doctors/..., /staff), so the frontend calls the same
addresses; only this file and the /docs group are the admin's own.
Endpoints that staff may call too (patients, contact inquiries, a doctor's visits) stay in their
own files: they are not admin-only.

Registered in main.py AFTER the doctors router: there, /doctors/me/... must be matched first,
else "{doctor_id}" here would also match the word "me" (and answer 422, "me" is not a number).
"""

from fastapi import APIRouter, UploadFile, status

from app.api.deps import AdminUser, DbSession
from app.schemas.availability import AvailabilityRead, AvailabilityWrite
from app.schemas.calendar import CalendarRead, CalendarWrite
from app.schemas.dashboard import DashboardRead
from app.schemas.employee import (
    DoctorCreate,
    DoctorRead,
    DoctorUpdate,
    StaffCreate,
    StaffMemberRead,
    StaffRead,
    StaffUpdate,
)
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize
from app.services import (
    availability_service,
    calendar_service,
    dashboard_service,
    employee_service,
)

router = APIRouter(tags=["admin"])


# ---------- the dashboard ----------


@router.get("/dashboard")
def get_dashboard(db: DbSession, _admin: AdminUser) -> DashboardRead:
    """Every figure of the admin's dashboard, counted by the database in one request."""
    return dashboard_service.get_dashboard(db)


# ---------- employee accounts ----------


@router.post("/doctors", status_code=status.HTTP_201_CREATED)
def create_doctor(data: DoctorCreate, db: DbSession, _admin: AdminUser) -> DoctorRead:
    return DoctorRead.from_user(employee_service.create_doctor(db, data))


@router.post("/staff", status_code=status.HTTP_201_CREATED)
def create_staff(data: StaffCreate, db: DbSession, _admin: AdminUser) -> StaffRead:
    return StaffRead.from_user(employee_service.create_staff(db, data))


@router.get("/staff")
def list_staff(
    db: DbSession,
    _admin: AdminUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
) -> Page[StaffMemberRead]:
    """Admins and staff, admins first, then by name."""
    members, total = employee_service.list_staff_members(db, page, page_size)
    return Page[StaffMemberRead](
        items=[StaffMemberRead.from_user(member) for member in members],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/staff/{staff_id}")
def get_staff_record(staff_id: int, db: DbSession, _admin: AdminUser) -> StaffRead:
    """The full record, e.g. to fill the edit form. An admin's id -> 404 (no staff row)."""
    return StaffRead.from_user(employee_service.get_staff(db, staff_id))


@router.put("/staff/{staff_id}")
def update_staff(staff_id: int, data: StaffUpdate, db: DbSession, _admin: AdminUser) -> StaffRead:
    return StaffRead.from_user(employee_service.update_staff(db, staff_id, data))


# ---------- any doctor's record and photo ----------


@router.get("/doctors/{doctor_id}/record")
def get_doctor_record(doctor_id: int, db: DbSession, _admin: AdminUser) -> DoctorRead:
    """The full record (salary, national ID, email...), e.g. to fill the admin's edit form."""
    return DoctorRead.from_user(employee_service.get_doctor(db, doctor_id).user)


@router.put("/doctors/{doctor_id}")
def update_doctor(
    doctor_id: int, data: DoctorUpdate, db: DbSession, _admin: AdminUser
) -> DoctorRead:
    return DoctorRead.from_user(employee_service.update_doctor(db, doctor_id, data))


@router.put("/doctors/{doctor_id}/photo")
def upload_doctor_photo(
    doctor_id: int, photo: UploadFile, db: DbSession, _admin: AdminUser
) -> DoctorRead:
    """Upload or replace the photo (multipart form, field name "photo")."""
    return DoctorRead.from_user(employee_service.set_doctor_photo(db, doctor_id, photo.file))


# ---------- any doctor's Google Calendar (the doctor's own: /doctors/me/calendar) ----------


@router.get("/doctors/{doctor_id}/calendar")
def get_doctor_calendar(doctor_id: int, db: DbSession, _admin: AdminUser) -> CalendarRead:
    return CalendarRead.from_doctor(employee_service.get_doctor(db, doctor_id))


@router.put("/doctors/{doctor_id}/calendar")
def set_doctor_calendar(
    doctor_id: int, data: CalendarWrite, db: DbSession, _admin: AdminUser
) -> CalendarRead:
    updated = calendar_service.set_calendar(db, doctor_id, data.calendar_id)
    return CalendarRead.from_doctor(updated)


@router.delete("/doctors/{doctor_id}/calendar", status_code=status.HTTP_204_NO_CONTENT)
def remove_doctor_calendar(doctor_id: int, db: DbSession, _admin: AdminUser) -> None:
    calendar_service.remove_calendar(db, doctor_id)


# ---------- any doctor's weekly hours (the doctor's own: /doctors/me/availability) ----------


@router.get("/doctors/{doctor_id}/availability")
def list_doctor_hours(doctor_id: int, db: DbSession, _admin: AdminUser) -> list[AvailabilityRead]:
    windows = availability_service.list_hours(db, doctor_id)
    return [AvailabilityRead.from_availability(window) for window in windows]


@router.post("/doctors/{doctor_id}/availability", status_code=status.HTTP_201_CREATED)
def add_doctor_hours(
    doctor_id: int, data: AvailabilityWrite, db: DbSession, _admin: AdminUser
) -> AvailabilityRead:
    window = availability_service.add_hours(db, doctor_id, data)
    return AvailabilityRead.from_availability(window)


@router.put("/doctors/{doctor_id}/availability/{hours_id}")
def update_doctor_hours(
    doctor_id: int, hours_id: int, data: AvailabilityWrite, db: DbSession, _admin: AdminUser
) -> AvailabilityRead:
    window = availability_service.update_hours(db, doctor_id, hours_id, data)
    return AvailabilityRead.from_availability(window)


@router.delete(
    "/doctors/{doctor_id}/availability/{hours_id}", status_code=status.HTTP_204_NO_CONTENT
)
def delete_doctor_hours(doctor_id: int, hours_id: int, db: DbSession, _admin: AdminUser) -> None:
    availability_service.delete_hours(db, doctor_id, hours_id)
