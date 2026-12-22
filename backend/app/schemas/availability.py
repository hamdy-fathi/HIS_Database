"""Request / response shapes for a doctor's weekly hours (doctor_availability) and free slots.

Hours are hospital local time (Africa/Cairo) without a time zone, like the TIME columns.
Free slots are full date-times WITH the time zone, ready to send back when booking.
"""

from datetime import UTC, date, datetime, time, timedelta
from typing import Annotated, Self

from pydantic import AfterValidator, AwareDatetime, BaseModel, ConfigDict, model_validator

from app.core.config import HOSPITAL_TIMEZONE, MAX_BOOKING_DAYS_AHEAD, VISIT_LENGTH_MINUTES
from app.models.dialysis import DayOfWeek
from app.models.doctor_availability import DoctorAvailability


def _no_time_zone(value: time) -> time:
    """The hours are always hospital time, so a time zone like "09:00+03:00" is refused."""
    if value.tzinfo is not None:
        raise ValueError("Give the hospital local time without a time zone, e.g. 09:00")
    return value


NOT_ON_SLOT_MARK = f"Must be on a {VISIT_LENGTH_MINUTES}-minute mark, e.g. 09:00 or 09:30"


def _is_on_slot_mark(value: time) -> bool:
    """09:00 and 09:30 yes; 09:10 or 09:00:15 no (slots are VISIT_LENGTH_MINUTES long)."""
    return value.minute % VISIT_LENGTH_MINUTES == 0 and value.second == value.microsecond == 0


def _on_slot_mark(value: time) -> time:
    if not _is_on_slot_mark(value):
        raise ValueError(NOT_ON_SLOT_MARK)
    return value


# A doctor's hour mark: hospital time, on a slot mark. So every window holds whole slots.
LocalTime = Annotated[time, AfterValidator(_no_time_zone), AfterValidator(_on_slot_mark)]

TOO_FAR_AHEAD = f"Must be at most {MAX_BOOKING_DAYS_AHEAD} days from today"


def _day_not_too_far_ahead(day: date) -> date:
    last_day = datetime.now(HOSPITAL_TIMEZONE).date() + timedelta(days=MAX_BOOKING_DAYS_AHEAD)
    if day > last_day:
        raise ValueError(TOO_FAR_AHEAD)
    return day


def time_not_too_far_ahead(value: datetime) -> datetime:
    """At most MAX_BOOKING_DAYS_AHEAD days from now. Shared with the operation time (T5)."""
    # Subtract in UTC: converting 9999-12-31T23:30Z to Cairo time would itself overflow.
    if value - datetime.now(UTC) > timedelta(days=MAX_BOOKING_DAYS_AHEAD):
        raise ValueError(TOO_FAR_AHEAD)
    return value


def _valid_booking_time(value: datetime) -> datetime:
    time_not_too_far_ahead(value)
    # Safe now (the date is near): look at the clock in hospital time, whatever zone was sent.
    if not _is_on_slot_mark(value.astimezone(HOSPITAL_TIMEZONE).time()):
        raise ValueError(NOT_ON_SLOT_MARK)
    return value


# A hospital date to ask free times for (?date=...).
BookingDay = Annotated[date, AfterValidator(_day_not_too_far_ahead)]
# A visit start time: with a time zone, on a slot mark, at most MAX_BOOKING_DAYS_AHEAD days ahead.
BookingTime = Annotated[AwareDatetime, AfterValidator(_valid_booking_time)]


# ---------- input ----------


class AvailabilityWrite(BaseModel):
    """Add a window, or replace one (PUT sends the full window)."""

    model_config = ConfigDict(extra="forbid")  # "doctor_id" -> 422: it comes from the token / URL

    day_of_week: DayOfWeek
    start_time: LocalTime
    end_time: LocalTime

    @model_validator(mode="after")
    def _ends_after_start(self) -> Self:
        # Same rule as the DB CHECK ends_after_start: here it gives 422 instead of a 500.
        if self.end_time <= self.start_time:
            raise ValueError("end_time must be after start_time")
        return self


# ---------- output ----------


class AvailabilityRead(BaseModel):
    id: int
    day_of_week: DayOfWeek
    start_time: time  # hospital local time
    end_time: time  # hospital local time

    @classmethod
    def from_availability(cls, window: DoctorAvailability) -> Self:
        return cls(
            id=window.id,
            day_of_week=window.day_of_week,
            start_time=window.start_time,
            end_time=window.end_time,
        )


class FreeSlotRead(BaseModel):
    """One free visit time. Send starts_at as scheduled_at to book it."""

    starts_at: datetime
    ends_at: datetime
