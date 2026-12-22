"""A doctor's weekly hours (doctor_availability), his free visit slots, and the doctor lock.

Knows nothing about HTTP.

THE DOCTOR LOCK (plan section 5.2, SELECT ... FOR NO KEY UPDATE): every write that books
or moves a doctor's time, or changes his hours, first calls lock_doctor(). A second request
for the same doctor then waits until the first one commits, and its check sees that row.
Lock order everywhere: the visit row (when changing one) -> the doctor row -> machine rows
by id (T4). No deadlocks.

Times: the hours are TIME columns in hospital time (Africa/Cairo). Visits are TIMESTAMPTZ.
Every comparison converts the visit to hospital time first.
"""

from collections.abc import Sequence
from datetime import date, datetime, time, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import HOSPITAL_TIMEZONE, VISIT_LENGTH_MINUTES
from app.core.errors import ConflictError, NotFoundError
from app.models.appointment import Appointment, AppointmentStatus
from app.models.dialysis import DayOfWeek, DialysisSession, SessionStatus
from app.models.doctor import Doctor
from app.models.doctor_availability import DoctorAvailability
from app.schemas.availability import AvailabilityWrite

DOCTOR_NOT_FOUND = "Doctor not found"
HOURS_NOT_FOUND = "Available hours not found"
HOURS_OVERLAP = "These hours overlap your other hours on the same day"
HOURS_HAVE_BOOKINGS = (
    "Some future visits or dialysis sessions are booked inside these hours. "
    "Cancel or move them first."
)
SLOT_NOT_FREE = "This time is not free. Choose one of the doctor's free times."

VISIT_LENGTH = timedelta(minutes=VISIT_LENGTH_MINUTES)

# A window from the DB (DoctorAvailability) or from a request (AvailabilityWrite).
# Both have day_of_week, start_time and end_time, which is all the checks below read.
Window = DoctorAvailability | AvailabilityWrite


# ---------- the doctor lock ----------


def lock_doctor(db: Session, doctor_id: int) -> None:
    """SELECT ... FOR NO KEY UPDATE on the doctor's row. Held until the transaction ends.

    404 if there is no such doctor.
    Must be a statement of its own, BEFORE the checks: only then do the checks (new statements)
    see what the request that held the lock before us has committed (READ COMMITTED).

    Why NO KEY UPDATE and not FOR UPDATE: two NO KEY UPDATE locks on one row still wait for
    each other, so bookings of one doctor still go one at a time. But it does NOT block the
    small "FOR KEY SHARE" lock PostgreSQL takes on the doctor row whenever another row that
    points at him is inserted (FK check), e.g. a dialysis session. FOR UPDATE would make those
    inserts wait too, and could even deadlock two such transactions. We never change the
    doctor's key (user_id), so FOR UPDATE would give us nothing more.
    """
    locked_id = db.scalar(
        select(Doctor.user_id)
        .where(Doctor.user_id == doctor_id)
        .with_for_update(key_share=True)  # renders FOR NO KEY UPDATE on PostgreSQL
    )
    if locked_id is None:
        raise NotFoundError(DOCTOR_NOT_FOUND)


def get_doctor(db: Session, doctor_id: int) -> Doctor:
    """The doctor, or 404. Needed where the id comes from the URL (admin, free times)."""
    doctor = db.get(Doctor, doctor_id)
    if doctor is None:
        raise NotFoundError(DOCTOR_NOT_FOUND)
    return doctor


# ---------- a doctor's weekly hours (set by the doctor, or by the admin) ----------


def list_hours(db: Session, doctor_id: int) -> list[DoctorAvailability]:
    """Monday first, then by start time."""
    get_doctor(db, doctor_id)
    windows = _all_windows(db, doctor_id)
    return sorted(windows, key=lambda window: (_day_number(window.day_of_week), window.start_time))


def add_hours(db: Session, doctor_id: int, data: AvailabilityWrite) -> DoctorAvailability:
    lock_doctor(db, doctor_id)
    _check_no_overlap(_all_windows(db, doctor_id), data)
    window = DoctorAvailability(
        doctor_id=doctor_id,
        day_of_week=data.day_of_week,
        start_time=data.start_time,
        end_time=data.end_time,
    )
    db.add(window)
    db.commit()
    return window


def update_hours(
    db: Session, doctor_id: int, hours_id: int, data: AvailabilityWrite
) -> DoctorAvailability:
    lock_doctor(db, doctor_id)
    window = _get_own_window(db, doctor_id, hours_id)
    other_windows = [other for other in _all_windows(db, doctor_id) if other.id != window.id]
    _check_no_overlap(other_windows, data)
    # D11: what was booked inside the old window must still fit after the change.
    _check_bookings_still_fit(db, doctor_id, window, [*other_windows, data])
    window.day_of_week = data.day_of_week
    window.start_time = data.start_time
    window.end_time = data.end_time
    db.commit()
    return window


def delete_hours(db: Session, doctor_id: int, hours_id: int) -> None:
    lock_doctor(db, doctor_id)
    window = _get_own_window(db, doctor_id, hours_id)
    other_windows = [other for other in _all_windows(db, doctor_id) if other.id != window.id]
    _check_bookings_still_fit(db, doctor_id, window, other_windows)  # D11
    db.delete(window)
    db.commit()


# ---------- free slots ----------


def list_free_slots(db: Session, doctor_id: int, day: date) -> list[tuple[datetime, datetime]]:
    """The doctor's free visit times on `day` (hospital date): (starts_at, ends_at) pairs."""
    get_doctor(db, doctor_id)
    return _free_slots(db, doctor_id, day, ignore_appointment_id=None)


def check_slot_is_free(
    db: Session, doctor_id: int, starts_at: datetime, ignore_appointment_id: int | None = None
) -> None:
    """409 unless starts_at is one of the doctor's free slots. Call lock_doctor() first.

    ignore_appointment_id: when rescheduling, the visit's own old time does not count as busy.
    """
    day = starts_at.astimezone(HOSPITAL_TIMEZONE).date()
    free_slots = _free_slots(db, doctor_id, day, ignore_appointment_id)
    free_starts = [slot_start for slot_start, _ in free_slots]
    # Aware datetimes compare by the real moment, so "07:00Z" equals "09:00+02:00".
    if starts_at not in free_starts:
        raise ConflictError(SLOT_NOT_FREE)


def _free_slots(
    db: Session, doctor_id: int, day: date, ignore_appointment_id: int | None
) -> list[tuple[datetime, datetime]]:
    """Cut each window of that weekday into VISIT_LENGTH slots; keep future slots no visit uses."""
    windows = db.scalars(
        select(DoctorAvailability)
        .where(
            DoctorAvailability.doctor_id == doctor_id,
            DoctorAvailability.day_of_week == _day_of_week(day),
        )
        .order_by(DoctorAvailability.start_time)
    ).all()
    busy_times = _busy_visit_times(db, doctor_id, day, ignore_appointment_id)
    now = datetime.now(HOSPITAL_TIMEZONE)

    free_slots = []
    for window in windows:
        slot_start = datetime.combine(day, window.start_time, tzinfo=HOSPITAL_TIMEZONE)
        window_end = datetime.combine(day, window.end_time, tzinfo=HOSPITAL_TIMEZONE)
        while slot_start + VISIT_LENGTH <= window_end:
            slot_end = slot_start + VISIT_LENGTH
            is_busy = any(_overlaps(busy, (slot_start, slot_end)) for busy in busy_times)
            if slot_start > now and not is_busy:
                free_slots.append((slot_start, slot_end))
            slot_start = slot_end
    return free_slots


def _busy_visit_times(
    db: Session, doctor_id: int, day: date, ignore_appointment_id: int | None
) -> list[tuple[datetime, datetime]]:
    """Times of the doctor's visits that touch `day` and are not cancelled.

    Dialysis sessions are NOT here: the doctor can supervise them while seeing patients (G10).
    """
    day_start = datetime.combine(day, time.min, tzinfo=HOSPITAL_TIMEZONE)
    next_day_start = datetime.combine(day + timedelta(days=1), time.min, tzinfo=HOSPITAL_TIMEZONE)
    statement = select(Appointment.scheduled_at, Appointment.ends_at).where(
        Appointment.doctor_id == doctor_id,
        Appointment.status != AppointmentStatus.CANCELLED,
        Appointment.scheduled_at < next_day_start,
        Appointment.ends_at > day_start,
    )
    if ignore_appointment_id is not None:
        statement = statement.where(Appointment.id != ignore_appointment_id)
    return [(row.scheduled_at, row.ends_at) for row in db.execute(statement)]


# ---------- checks on hours ----------


def _check_no_overlap(existing_windows: Sequence[DoctorAvailability], new: Window) -> None:
    """D11: two windows of one doctor on the same day never overlap. 09-12 and 12-14 is fine."""
    for window in existing_windows:
        same_day = window.day_of_week == new.day_of_week
        if same_day and window.start_time < new.end_time and window.end_time > new.start_time:
            raise ConflictError(HOURS_OVERLAP)


def _check_bookings_still_fit(
    db: Session, doctor_id: int, old_window: DoctorAvailability, windows_after: Sequence[Window]
) -> None:
    """D11: 409 if a future booking that was inside old_window fits no window after the change.

    Bookings = visits with status booked + dialysis sessions with status scheduled.
    Only bookings inside old_window are checked: the change can't affect the others.
    """
    for starts_at, ends_at in _future_bookings(db, doctor_id):
        was_inside = _fits_a_window([old_window], starts_at, ends_at)
        if was_inside and not _fits_a_window(windows_after, starts_at, ends_at):
            raise ConflictError(HOURS_HAVE_BOOKINGS)


def _future_bookings(db: Session, doctor_id: int) -> list[tuple[datetime, datetime]]:
    now = datetime.now(HOSPITAL_TIMEZONE)
    visits = db.execute(
        select(Appointment.scheduled_at.label("starts_at"), Appointment.ends_at).where(
            Appointment.doctor_id == doctor_id,
            Appointment.status == AppointmentStatus.BOOKED,
            Appointment.ends_at > now,
        )
    )
    # A scheduled session always has its times (DB CHECK booked_has_machine_and_times).
    sessions = db.execute(
        select(
            DialysisSession.started_at.label("starts_at"),
            DialysisSession.ended_at.label("ends_at"),
        ).where(
            DialysisSession.doctor_id == doctor_id,
            DialysisSession.status == SessionStatus.SCHEDULED,
            DialysisSession.ended_at > now,
        )
    )
    return [(row.starts_at, row.ends_at) for row in [*visits, *sessions]]


def _fits_a_window(windows: Sequence[Window], starts_at: datetime, ends_at: datetime) -> bool:
    """True if [starts_at, ends_at) is inside ONE of the windows, on the right weekday."""
    local_start = starts_at.astimezone(HOSPITAL_TIMEZONE)
    local_end = ends_at.astimezone(HOSPITAL_TIMEZONE)
    if local_start.date() != local_end.date():
        return False  # crosses midnight: no window can hold it
    day_of_week = _day_of_week(local_start.date())
    return any(
        window.day_of_week == day_of_week
        and window.start_time <= local_start.time()
        and local_end.time() <= window.end_time
        for window in windows
    )


# ---------- small helpers ----------


def _all_windows(db: Session, doctor_id: int) -> list[DoctorAvailability]:
    return list(
        db.scalars(select(DoctorAvailability).where(DoctorAvailability.doctor_id == doctor_id))
    )


def _get_own_window(db: Session, doctor_id: int, hours_id: int) -> DoctorAvailability:
    """404 if missing OR another doctor's window (same answer: never tells it exists)."""
    window = db.scalar(
        select(DoctorAvailability).where(
            DoctorAvailability.id == hours_id, DoctorAvailability.doctor_id == doctor_id
        )
    )
    if window is None:
        raise NotFoundError(HOURS_NOT_FOUND)
    return window


def _overlaps(first: tuple[datetime, datetime], second: tuple[datetime, datetime]) -> bool:
    """Plan 5.3 point 8: start < other end AND end > other start. Touching is not overlapping."""
    return first[0] < second[1] and first[1] > second[0]


def _day_of_week(day: date) -> DayOfWeek:
    return list(DayOfWeek)[day.weekday()]  # DayOfWeek is in date.weekday() order


def _day_number(day_of_week: DayOfWeek) -> int:
    return list(DayOfWeek).index(day_of_week)
