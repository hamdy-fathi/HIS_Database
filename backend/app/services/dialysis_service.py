"""Dialysis (T4): a schedule made from a doctor's decision, emergency sessions, and what
happens to a session on the day (completed / missed / cancelled).

Knows nothing about HTTP. The route checked the role; which schedule or session a caller
may touch is checked here.

Your T4 decisions that shape this file:
- NO machine logic for now: every session uses the one machine row DIALYSIS_MACHINE_ID,
  created at server start. No free-machine search, no machine lock, no overlap check.
- Sessions are NOT tied to the doctor's weekly hours: the doctor only supervises them.

Locks (each path locks ONE row, so two requests can never wait for each other in a circle):
- scheduling locks the decision row: two requests for one decision go one at a time, and the
  second one sees the first one's schedule -> 409 (not a 500 from the UNIQUE decision_id);
- ending a schedule locks the schedule row;
- complete / missed / cancel lock the session row.
"""

import logging
from collections.abc import Sequence
from datetime import UTC, date, datetime, time, timedelta

from sqlalchemy import ColumnElement, Select, exists, select, text, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload, selectinload

from app.core.config import DIALYSIS_MACHINE_ID, HOSPITAL_TIMEZONE
from app.core.errors import ConflictError, ForbiddenError, NotFoundError, UnprocessableError
from app.core.security import AccessTokenPayload
from app.models.dialysis import (
    DayOfWeek,
    DialysisMachine,
    DialysisSchedule,
    DialysisScheduleDay,
    DialysisSession,
    SessionStatus,
)
from app.models.doctor import Doctor
from app.models.doctor_decision import DecisionType
from app.models.patient import Patient
from app.models.user import UserRole
from app.schemas.dialysis import (
    DialysisScheduleCreate,
    DialysisSessionComplete,
    EmergencySessionCreate,
)
from app.services import appointment_service, decision_service, employee_service

logger = logging.getLogger(__name__)

# The seeded machine row (your choice of values). station_number empty, status available.
DEFAULT_MACHINE_SERIAL_NUMBER = "DEFAULT-1"
DEFAULT_MACHINE_MODEL = "Default model"

NOT_A_DIALYSIS_DECISION = "This is not a dialysis decision"
DECISION_ALREADY_USED = "This decision already has a dialysis schedule"
WRONG_NUMBER_OF_DAYS = "Pick exactly {count} days: the doctor ordered {count} sessions a week"
STARTS_AFTER_END = "start_date must be on or before the decision's end_date ({end_date})"
NO_SESSION_DATES = "No session falls between start_date and end_date on these days"
SCHEDULE_NOT_FOUND = "Dialysis schedule not found"
NOT_YOUR_SCHEDULE = "Only the supervising doctor, staff or the admin can end this schedule"
SCHEDULE_ALREADY_ENDED = "This schedule has already ended"
SESSION_NOT_FOUND = "Dialysis session not found"
ONLY_SCHEDULED_CAN_CHANGE = "Only a scheduled session can be changed"
SESSION_NOT_STARTED = "This session has not started yet"
SESSION_ALREADY_STARTED = "This session has already started: mark it missed or record it"
REAL_START_NOT_ON_SESSION_DATE = "started_at must be on the session's date ({session_date})"
DOCTOR_ID_REQUIRED = "doctor_id is required when staff or the admin book an emergency session"
DOCTOR_ID_NOT_ALLOWED = "A doctor supervises the emergency session himself: leave doctor_id out"


# ---------- the one machine (seeded at server start) ----------


def create_default_machine_if_missing(db: Session) -> None:
    """Create machine DIALYSIS_MACHINE_ID if it doesn't exist. Safe to call every start."""
    if db.get(DialysisMachine, DIALYSIS_MACHINE_ID) is not None:
        return
    db.add(
        DialysisMachine(
            id=DIALYSIS_MACHINE_ID,
            serial_number=DEFAULT_MACHINE_SERIAL_NUMBER,
            model=DEFAULT_MACHINE_MODEL,
        )
    )
    try:
        db.flush()
    except IntegrityError:
        # Another server process created it at the same moment, or the serial is taken.
        db.rollback()
        logger.error("Default dialysis machine not created: id or serial number already used")
        return
    # We gave the id ourselves, so PostgreSQL's id counter did not move. Move it past the
    # highest id, or the next machine added without an id would get 1 too (duplicate key).
    db.execute(
        text(
            "SELECT setval(pg_get_serial_sequence('dialysis_machines', 'id'),"
            " (SELECT max(id) FROM dialysis_machines))"
        )
    )
    db.commit()
    logger.warning("Default dialysis machine created: id=%s", DIALYSIS_MACHINE_ID)


# ---------- a schedule from a decision ----------


def schedule_from_decision(
    db: Session, data: DialysisScheduleCreate, caller: AccessTokenPayload
) -> DialysisSchedule:
    """Saves the schedule, its days and EVERY session until end_date in one transaction."""
    patient_id = appointment_service.patient_of_booking(data.patient_id, caller)
    decision = decision_service.lock_patients_decision(db, data.decision_id, patient_id)
    if decision.decision_type != DecisionType.DIALYSIS:
        raise ConflictError(NOT_A_DIALYSIS_DECISION)
    # A new statement AFTER the lock: sees a schedule committed by a request that held it before.
    if db.scalar(select(exists().where(DialysisSchedule.decision_id == decision.id))):
        raise ConflictError(DECISION_ALREADY_USED)
    if len(data.days_of_week) != decision.sessions_per_week:
        raise UnprocessableError(WRONG_NUMBER_OF_DAYS.format(count=decision.sessions_per_week))
    if data.start_date > decision.end_date:
        raise UnprocessableError(STARTS_AFTER_END.format(end_date=decision.end_date))

    session_starts = _session_starts(
        data.days_of_week, data.start_time, data.start_date, decision.end_date
    )
    if not session_starts:
        raise UnprocessableError(NO_SESSION_DATES)

    doctor_id = decision.appointment.doctor_id  # the supervisor = the doctor who decided
    schedule = DialysisSchedule(
        patient_id=patient_id,
        doctor_id=doctor_id,
        decision_id=decision.id,
        start_time=data.start_time,
        # Copied from the decision on purpose: the decision is what the doctor ordered,
        # the schedule is what is happening now (it can end early).
        duration_minutes=decision.duration_minutes,
        start_date=data.start_date,
        end_date=decision.end_date,
        days=[DialysisScheduleDay(day_of_week=day) for day in data.days_of_week],
    )
    db.add(schedule)
    db.flush()  # gives schedule.id for the sessions
    duration = timedelta(minutes=decision.duration_minutes)
    db.add_all(
        DialysisSession(
            schedule_id=schedule.id,
            patient_id=patient_id,  # must equal the schedule's patient (composite FK)
            doctor_id=doctor_id,
            machine_id=DIALYSIS_MACHINE_ID,
            session_date=starts_at.date(),
            # The BOOKED time. The nurse writes the real times when recording it.
            started_at=starts_at,
            # Added in UTC: "+ 4 hours" on a Cairo time adds CLOCK hours, which is wrong on
            # the two nights a year the clocks change (a session would last 3 or 5 hours).
            ended_at=starts_at.astimezone(UTC) + duration,
        )
        for starts_at in session_starts
    )
    db.commit()  # releases the decision lock
    return schedule


def _session_starts(
    days: Sequence[DayOfWeek], start_time: time, first_day: date, last_day: date
) -> list[datetime]:
    """Every chosen weekday from first_day to last_day (both included), at start_time in
    hospital time. Times already passed (earlier today) are skipped."""
    now = datetime.now(HOSPITAL_TIMEZONE)
    starts = []
    day = first_day
    while day <= last_day:
        if DayOfWeek.of_date(day) in days:
            starts_at = datetime.combine(day, start_time, tzinfo=HOSPITAL_TIMEZONE)
            if starts_at > now:
                starts.append(starts_at)
        day += timedelta(days=1)
    return starts


# ---------- ending a schedule early ----------


def end_schedule(db: Session, schedule_id: int, caller: AccessTokenPayload) -> DialysisSchedule:
    """is_active = false; its sessions that have not started yet become cancelled.

    end_date is kept: it is what the doctor ordered (history).
    Sessions already started stay 'scheduled', to be recorded or marked missed.
    """
    schedule = db.scalar(
        select(DialysisSchedule).where(DialysisSchedule.id == schedule_id).with_for_update()
    )
    if schedule is None:
        raise NotFoundError(SCHEDULE_NOT_FOUND)
    if caller.role == UserRole.DOCTOR and schedule.doctor_id != caller.user_id:
        raise ForbiddenError(NOT_YOUR_SCHEDULE)  # staff and the admin: any schedule
    if not schedule.is_active:
        raise ConflictError(SCHEDULE_ALREADY_ENDED)
    schedule.is_active = False
    _cancel_sessions_not_started(db, DialysisSession.schedule_id == schedule.id)
    db.commit()
    return schedule


def cancel_patients_future_sessions(db: Session, patient_id: int) -> None:
    """T7, deleting a patient: their active schedules end (is_active = false) and every session
    of theirs that hasn't started -> cancelled (emergency sessions too: no schedule needed).

    NOT committed here: patient_service.delete_patient commits it together with the delete.
    """
    db.execute(
        update(DialysisSchedule)
        .where(DialysisSchedule.patient_id == patient_id, DialysisSchedule.is_active)
        .values(is_active=False)
    )
    _cancel_sessions_not_started(db, DialysisSession.patient_id == patient_id)


def _cancel_sessions_not_started(db: Session, which_sessions: ColumnElement[bool]) -> None:
    """Scheduled sessions (of one schedule, or one patient) that haven't started -> cancelled.

    One UPDATE: PostgreSQL locks each row it changes, so recording one of them at the same
    moment waits in line. Sessions already started stay 'scheduled', to be recorded or missed.
    """
    db.execute(
        update(DialysisSession)
        .where(
            which_sessions,
            DialysisSession.status == SessionStatus.SCHEDULED,
            DialysisSession.started_at > datetime.now(HOSPITAL_TIMEZONE),
        )
        .values(status=SessionStatus.CANCELLED)
    )


# ---------- an emergency session ----------


def book_emergency_session(
    db: Session, data: EmergencySessionCreate, caller: AccessTokenPayload
) -> DialysisSession:
    """No decision, no schedule. Status scheduled; the nurse records it with complete_session."""
    doctor_id = _supervising_doctor(data.doctor_id, caller)
    employee_service.get_doctor(db, doctor_id)  # 404 if no such doctor
    if db.get(Patient, data.patient_id) is None:
        raise NotFoundError(appointment_service.PATIENT_NOT_FOUND)
    session = DialysisSession(
        schedule_id=None,
        patient_id=data.patient_id,
        doctor_id=doctor_id,
        machine_id=DIALYSIS_MACHINE_ID,
        session_date=data.started_at.astimezone(HOSPITAL_TIMEZONE).date(),
        started_at=data.started_at,
        ended_at=data.started_at + timedelta(minutes=data.duration_minutes),
        notes=data.notes,
    )
    db.add(session)
    db.commit()
    return session


def _supervising_doctor(doctor_id: int | None, caller: AccessTokenPayload) -> int:
    """A doctor supervises it himself (id from the token); staff and the admin name the doctor."""
    if caller.role == UserRole.DOCTOR:
        if doctor_id is not None:
            raise UnprocessableError(DOCTOR_ID_NOT_ALLOWED)
        return caller.user_id
    if doctor_id is None:
        raise UnprocessableError(DOCTOR_ID_REQUIRED)
    return doctor_id


# ---------- a session on the day ----------


def complete_session(
    db: Session, session_id: int, data: DialysisSessionComplete
) -> DialysisSession:
    """The real times + measurements (G15). Only once its booked start has come."""
    session = _get_scheduled_session(db, session_id)
    _check_has_started(session)
    # Compared with the day's limits, NOT converted to Cairo time: converting a value like
    # 0001-01-01T00:00+05:00 would overflow (a 500).
    day_start = datetime.combine(session.session_date, time.min, tzinfo=HOSPITAL_TIMEZONE)
    next_day_start = datetime.combine(
        session.session_date + timedelta(days=1), time.min, tzinfo=HOSPITAL_TIMEZONE
    )
    if not day_start <= data.started_at < next_day_start:
        raise UnprocessableError(
            REAL_START_NOT_ON_SESSION_DATE.format(session_date=session.session_date)
        )
    session.status = SessionStatus.COMPLETED
    session.started_at = data.started_at  # the booked time becomes the real time
    session.ended_at = data.ended_at
    session.pre_weight_kg = data.pre_weight_kg
    session.post_weight_kg = data.post_weight_kg
    session.pre_bp_systolic = data.pre_bp_systolic
    session.pre_bp_diastolic = data.pre_bp_diastolic
    session.post_bp_systolic = data.post_bp_systolic
    session.post_bp_diastolic = data.post_bp_diastolic
    session.fluid_removed_ml = data.fluid_removed_ml
    if data.notes is not None:
        session.notes = data.notes
    db.commit()
    return session


def mark_missed(db: Session, session_id: int) -> DialysisSession:
    """The patient didn't come: only once its booked start has come."""
    session = _get_scheduled_session(db, session_id)
    _check_has_started(session)
    session.status = SessionStatus.MISSED
    db.commit()
    return session


def cancel_session(db: Session, session_id: int) -> DialysisSession:
    """Only before its booked start. After that it is missed or recorded."""
    session = _get_scheduled_session(db, session_id)
    if datetime.now(HOSPITAL_TIMEZONE) >= session.started_at:
        raise ConflictError(SESSION_ALREADY_STARTED)
    session.status = SessionStatus.CANCELLED
    db.commit()
    return session


def _get_scheduled_session(db: Session, session_id: int) -> DialysisSession:
    """The session, locked (SELECT ... FOR UPDATE), if it is still scheduled. Else 404 / 409.

    The lock makes two changes of one session wait in line, e.g. a "missed" and a "complete"
    at the same moment can't both pass the "is scheduled" check.
    """
    session = db.scalar(
        select(DialysisSession).where(DialysisSession.id == session_id).with_for_update()
    )
    if session is None:
        raise NotFoundError(SESSION_NOT_FOUND)
    if session.status != SessionStatus.SCHEDULED:
        raise ConflictError(ONLY_SCHEDULED_CAN_CHANGE)
    return session


def _check_has_started(session: DialysisSession) -> None:
    """409 while the session's booked start is still in the future."""
    if datetime.now(HOSPITAL_TIMEZONE) < session.started_at:
        raise ConflictError(SESSION_NOT_STARTED)


# ---------- reading sessions ----------


def list_sessions(
    db: Session,
    first_day: date | None = None,
    last_day: date | None = None,
    patient_id: int | None = None,
) -> Sequence[DialysisSession]:
    """Sessions by date and start time. first_day = last_day: the nurses' day list.

    Every filter is optional (hospital dates, both days included).
    """
    appointment_service.check_day_range(first_day, last_day)
    statement = _sessions_with_names()
    if first_day is not None:
        statement = statement.where(DialysisSession.session_date >= first_day)
    if last_day is not None:
        statement = statement.where(DialysisSession.session_date <= last_day)
    if patient_id is not None:
        statement = statement.where(DialysisSession.patient_id == patient_id)
    order = (DialysisSession.session_date, DialysisSession.started_at, DialysisSession.id)
    return db.scalars(statement.order_by(*order)).all()


def list_schedule_sessions(db: Session, schedule_id: int) -> Sequence[DialysisSession]:
    """The sessions of one schedule, by date."""
    statement = _sessions_with_names().where(DialysisSession.schedule_id == schedule_id)
    return db.scalars(statement.order_by(DialysisSession.session_date)).all()


# ---------- schedules: the list and one schedule ----------


def list_schedules(
    db: Session, patient_id: int | None = None, is_active: bool | None = None
) -> Sequence[DialysisSchedule]:
    """Active schedules first, then the newest. Both filters are optional."""
    statement = select_schedules()
    if patient_id is not None:
        statement = statement.where(DialysisSchedule.patient_id == patient_id)
    if is_active is not None:
        statement = statement.where(DialysisSchedule.is_active == is_active)
    return db.scalars(statement).all()


def get_schedule(db: Session, schedule_id: int) -> DialysisSchedule:
    schedule = db.scalar(select_schedules().where(DialysisSchedule.id == schedule_id))
    if schedule is None:
        raise NotFoundError(SCHEDULE_NOT_FOUND)
    return schedule


def select_schedules() -> Select[tuple[DialysisSchedule]]:
    """Schedules + their days and the doctor's and the patient's names: active first, then the
    newest. Shared with patient_history_service (one patient's schedules)."""
    return (
        select(DialysisSchedule)
        .options(
            selectinload(DialysisSchedule.days),
            joinedload(DialysisSchedule.doctor).joinedload(Doctor.user),
            joinedload(DialysisSchedule.patient).joinedload(Patient.user),
        )
        .order_by(
            DialysisSchedule.is_active.desc(),
            DialysisSchedule.start_date.desc(),
            DialysisSchedule.id.desc(),
        )
    )


def _sessions_with_names() -> Select[tuple[DialysisSession]]:
    """Sessions + the doctor's and the patient's names, in the same query."""
    return select(DialysisSession).options(
        joinedload(DialysisSession.doctor).joinedload(Doctor.user),
        joinedload(DialysisSession.patient).joinedload(Patient.user),
    )
