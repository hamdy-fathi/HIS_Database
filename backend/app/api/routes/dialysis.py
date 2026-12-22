"""HTTP endpoints for dialysis (T4): /dialysis-schedules and /dialysis-sessions.

Two routers in one file: the two URLs are one feature. Which schedule or session a caller
may touch (a doctor's own schedule, a patient's own decision) is checked in the service.
"""

from fastapi import APIRouter, status

from app.api.deps import BookingUser, DbSession, EmployeeUser
from app.schemas.dialysis import (
    DialysisScheduleCreate,
    DialysisScheduleRead,
    DialysisScheduleWithSessionsRead,
    DialysisSessionComplete,
    EmergencySessionCreate,
    SessionsDay,
)
from app.schemas.page import FromDay, ToDay
from app.schemas.patient_history import DialysisSessionRead
from app.services import dialysis_service

schedules_router = APIRouter(prefix="/dialysis-schedules", tags=["dialysis"])
sessions_router = APIRouter(prefix="/dialysis-sessions", tags=["dialysis"])


# ---------- schedules ----------


@schedules_router.get("")
def list_dialysis_schedules(
    db: DbSession,
    _employee: EmployeeUser,
    patient_id: int | None = None,
    is_active: bool | None = None,  # ?is_active=true: the schedules running now
) -> list[DialysisScheduleRead]:
    """Active schedules first, then the newest.

    A patient's current schedule: ?patient_id=12&is_active=true.
    """
    schedules = dialysis_service.list_schedules(db, patient_id, is_active)
    return [DialysisScheduleRead.from_schedule(schedule) for schedule in schedules]


@schedules_router.get("/{schedule_id}")
def get_dialysis_schedule(
    schedule_id: int, db: DbSession, _employee: EmployeeUser
) -> DialysisScheduleWithSessionsRead:
    schedule = dialysis_service.get_schedule(db, schedule_id)
    sessions = dialysis_service.list_schedule_sessions(db, schedule.id)
    return DialysisScheduleWithSessionsRead.with_sessions(schedule, sessions)


@schedules_router.post("", status_code=status.HTTP_201_CREATED)
def create_dialysis_schedule(
    data: DialysisScheduleCreate, db: DbSession, caller: BookingUser
) -> DialysisScheduleWithSessionsRead:
    """The patient (or staff / admin for them) picks the days of a dialysis decision."""
    schedule = dialysis_service.schedule_from_decision(db, data, caller)
    sessions = dialysis_service.list_schedule_sessions(db, schedule.id)
    return DialysisScheduleWithSessionsRead.with_sessions(schedule, sessions)


@schedules_router.post("/{schedule_id}/end")
def end_dialysis_schedule(
    schedule_id: int, db: DbSession, caller: EmployeeUser
) -> DialysisScheduleWithSessionsRead:
    schedule = dialysis_service.end_schedule(db, schedule_id, caller)
    sessions = dialysis_service.list_schedule_sessions(db, schedule.id)
    return DialysisScheduleWithSessionsRead.with_sessions(schedule, sessions)


# ---------- sessions ----------


@sessions_router.get("")
def list_dialysis_sessions(
    db: DbSession,
    _: EmployeeUser,
    day: SessionsDay = None,
    first_day: FromDay = None,
    last_day: ToDay = None,
    patient_id: int | None = None,
) -> list[DialysisSessionRead]:
    """Sessions by date and start time. ?date= is the nurses' day list; ?from=&to= a range
    (the upcoming / past tabs). Every filter is optional."""
    if day is not None:
        first_day = last_day = day
    sessions = dialysis_service.list_sessions(db, first_day, last_day, patient_id)
    return [DialysisSessionRead.from_session(session) for session in sessions]


@sessions_router.post("", status_code=status.HTTP_201_CREATED)
def book_emergency_session(
    data: EmergencySessionCreate, db: DbSession, caller: EmployeeUser
) -> DialysisSessionRead:
    session = dialysis_service.book_emergency_session(db, data, caller)
    return DialysisSessionRead.from_session(session)


@sessions_router.post("/{session_id}/complete")
def complete_dialysis_session(
    session_id: int, data: DialysisSessionComplete, db: DbSession, _: EmployeeUser
) -> DialysisSessionRead:
    session = dialysis_service.complete_session(db, session_id, data)
    return DialysisSessionRead.from_session(session)


@sessions_router.post("/{session_id}/missed")
def mark_dialysis_session_missed(
    session_id: int, db: DbSession, _: EmployeeUser
) -> DialysisSessionRead:
    session = dialysis_service.mark_missed(db, session_id)
    return DialysisSessionRead.from_session(session)


@sessions_router.post("/{session_id}/cancel")
def cancel_dialysis_session(session_id: int, db: DbSession, _: EmployeeUser) -> DialysisSessionRead:
    session = dialysis_service.cancel_session(db, session_id)
    return DialysisSessionRead.from_session(session)
