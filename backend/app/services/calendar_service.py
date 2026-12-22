"""Doctors' Google Calendars: save a doctor's calendar ID, and keep their visits in it.

One-way, HIS -> Google: booking adds the event, rescheduling moves it, cancelling removes it.
appointment_service calls this AFTER the visit is saved (committed), so a Google problem never
undoes or blocks a booking: it is only logged. A visit Google missed has no google_event_id,
and its next reschedule adds it.
"""

import logging
from collections.abc import Sequence
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core import google_calendar
from app.core.config import HOSPITAL_TIMEZONE
from app.core.errors import ServiceUnavailableError, UnprocessableError
from app.models.appointment import Appointment, AppointmentStatus, AppointmentType
from app.models.doctor import Doctor
from app.services.availability_service import get_doctor

logger = logging.getLogger(__name__)

CALENDAR_NOT_SHARED = (
    "HIS can't add events to this calendar. In Google Calendar, share it with {robot_email} "
    'and choose "Make changes to events", then try again.'
)
GOOGLE_NOT_ANSWERING = "Google Calendar didn't answer. Try again in a minute."
VISIT_TITLES = {
    AppointmentType.CONSULTATION: "Consultation",
    AppointmentType.FOLLOW_UP: "Follow-up",
}


# ---------- the doctor's calendar ID ----------


def set_calendar(db: Session, doctor_id: int, calendar_id: str) -> Doctor:
    """Save (or change) the calendar this doctor's visits are written into.

    With the sync on, Google is asked first whether the robot may write there, so a wrong ID or
    a calendar that isn't shared is refused now (422), not found out at the first booking.
    The doctor's upcoming visits then go into it: visits booked before it was saved too.
    Changing to another calendar moves them: out of the old calendar, into the new one.
    Saving the same calendar again only updates them, so nothing is doubled.
    """
    doctor = get_doctor(db, doctor_id)
    if google_calendar.is_enabled():
        _check_robot_can_write(calendar_id)
    if doctor.google_calendar_id not in (None, calendar_id):
        for visit in _upcoming_visits(db, doctor_id):
            remove_visit_from_calendar(db, visit)  # still uses the old calendar ID
    doctor.google_calendar_id = calendar_id
    db.commit()
    for visit in _upcoming_visits(db, doctor_id):
        put_visit_in_calendar(db, visit)
    return doctor


def remove_calendar(db: Session, doctor_id: int) -> None:
    """Stop copying this doctor's visits. Their upcoming visits are taken out of the calendar
    first, so it isn't left with events HIS would never move or delete again."""
    doctor = get_doctor(db, doctor_id)
    for visit in _upcoming_visits(db, doctor_id):
        remove_visit_from_calendar(db, visit)
    doctor.google_calendar_id = None
    db.commit()


def _upcoming_visits(db: Session, doctor_id: int) -> Sequence[Appointment]:
    """The doctor's booked visits that haven't started yet."""
    return db.scalars(
        select(Appointment).where(
            Appointment.doctor_id == doctor_id,
            Appointment.status == AppointmentStatus.BOOKED,
            Appointment.scheduled_at > datetime.now(HOSPITAL_TIMEZONE),
        )
    ).all()


def _check_robot_can_write(calendar_id: str) -> None:
    try:
        can_write = google_calendar.can_write_to(calendar_id)
    except google_calendar.CalendarError as error:
        logger.warning("Couldn't check a doctor's Google Calendar: %s", error)
        raise ServiceUnavailableError(GOOGLE_NOT_ANSWERING) from error
    if not can_write:
        robot_email = google_calendar.robot_email()
        raise UnprocessableError(CALENDAR_NOT_SHARED.format(robot_email=robot_email))


# ---------- the visits in the calendar ----------


def put_visit_in_calendar(db: Session, visit: Appointment) -> None:
    """After booking or rescheduling: show the visit at its time in its doctor's calendar."""
    calendar_id = visit.doctor.google_calendar_id
    if not google_calendar.is_enabled() or calendar_id is None:
        return
    event = _event_of(visit)
    try:
        moved = visit.google_event_id is not None and google_calendar.update_event(
            calendar_id, visit.google_event_id, event
        )
        if not moved:
            # A new visit, or its old event is gone (deleted in Google, or another calendar now).
            visit.google_event_id = google_calendar.create_event(calendar_id, event)
            db.commit()
    except google_calendar.CalendarError as error:
        logger.warning("Visit %s is saved, but not in Google Calendar: %s", visit.id, error)


def remove_visit_from_calendar(db: Session, visit: Appointment) -> None:
    """After cancelling: delete the visit's event from its doctor's calendar."""
    calendar_id = visit.doctor.google_calendar_id
    if not google_calendar.is_enabled() or calendar_id is None or visit.google_event_id is None:
        return
    try:
        google_calendar.delete_event(calendar_id, visit.google_event_id)
    except google_calendar.CalendarError as error:
        # The id stays: a cancelled visit with an event id is an event still left in Google.
        logger.warning("Visit %s is cancelled, but its Google event stays: %s", visit.id, error)
        return
    visit.google_event_id = None
    db.commit()


def _event_of(visit: Appointment) -> google_calendar.CalendarEvent:
    """What the doctor sees in their calendar: the type of visit and the patient's name."""
    patient_name = visit.patient.user.full_name if visit.patient else "patient removed"
    return google_calendar.CalendarEvent(
        title=f"{VISIT_TITLES[visit.type]}: {patient_name}",
        details=f"HIS visit #{visit.id}. Change or cancel it in HIS: edits made here stay here.",
        starts_at=visit.scheduled_at,
        ends_at=visit.ends_at,
    )
