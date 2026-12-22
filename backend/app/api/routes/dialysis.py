"""HTTP endpoints for dialysis (T4): /dialysis-schedules and /dialysis-sessions.

Two routers in one file: the two URLs are one feature. Which schedule or session a caller
may touch (a doctor's own schedule, a patient's own decision) is checked in the service.
"""

from fastapi import APIRouter, status

from app.api.deps import BookingUser, DbSession, DoctorOrStaffUser
from app.schemas.dialysis import (
    DialysisScheduleCreate,
    DialysisScheduleRead,
    DialysisSessionComplete,
    EmergencySessionCreate,
    SessionsDay,
)
from app.schemas.patient_history import DialysisSessionRead
from app.services import dialysis_service

schedules_router = APIRouter(prefix="/dialysis-schedules", tags=["dialysis"])
sessions_router = APIRouter(prefix="/dialysis-sessions", tags=["dialysis"])


# ---------- schedules ----------


@schedules_router.post("", status_code=status.HTTP_201_CREATED)
def create_dialysis_schedule(
    data: DialysisScheduleCreate, db: DbSession, caller: BookingUser
) -> DialysisScheduleRead:
    """The patient (or staff / admin for them) picks the days of a dialysis decision."""
    schedule = dialysis_service.schedule_from_decision(db, data, caller)
    sessions = dialysis_service.list_schedule_sessions(db, schedule.id)
    return DialysisScheduleRead.from_schedule(schedule, sessions)


@schedules_router.post("/{schedule_id}/end")
def end_dialysis_schedule(
    schedule_id: int, db: DbSession, caller: DoctorOrStaffUser
) -> DialysisScheduleRead:
    schedule = dialysis_service.end_schedule(db, schedule_id, caller)
    sessions = dialysis_service.list_schedule_sessions(db, schedule.id)
    return DialysisScheduleRead.from_schedule(schedule, sessions)


# ---------- sessions ----------


@sessions_router.get("")
def list_dialysis_sessions(
    day: SessionsDay, db: DbSession, _: DoctorOrStaffUser
) -> list[DialysisSessionRead]:
    """The nurses' day list: every session on ?date=, by start time."""
    sessions = dialysis_service.list_sessions_on(db, day)
    return [DialysisSessionRead.from_session(session) for session in sessions]


@sessions_router.post("", status_code=status.HTTP_201_CREATED)
def book_emergency_session(
    data: EmergencySessionCreate, db: DbSession, caller: DoctorOrStaffUser
) -> DialysisSessionRead:
    session = dialysis_service.book_emergency_session(db, data, caller)
    return DialysisSessionRead.from_session(session)


@sessions_router.post("/{session_id}/complete")
def complete_dialysis_session(
    session_id: int, data: DialysisSessionComplete, db: DbSession, _: DoctorOrStaffUser
) -> DialysisSessionRead:
    session = dialysis_service.complete_session(db, session_id, data)
    return DialysisSessionRead.from_session(session)


@sessions_router.post("/{session_id}/missed")
def mark_dialysis_session_missed(
    session_id: int, db: DbSession, _: DoctorOrStaffUser
) -> DialysisSessionRead:
    session = dialysis_service.mark_missed(db, session_id)
    return DialysisSessionRead.from_session(session)


@sessions_router.post("/{session_id}/cancel")
def cancel_dialysis_session(
    session_id: int, db: DbSession, _: DoctorOrStaffUser
) -> DialysisSessionRead:
    session = dialysis_service.cancel_session(db, session_id)
    return DialysisSessionRead.from_session(session)
