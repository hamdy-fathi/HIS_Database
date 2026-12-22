"""Request / response shapes for a doctor's Google Calendar (/doctors/me/calendar)."""

import re
from typing import Annotated, Self

from pydantic import AfterValidator, BaseModel, ConfigDict, StringConstraints

from app.core import google_calendar
from app.models.doctor import Doctor

# A Google calendar ID looks like an email: name@gmail.com for a person's main calendar, or
# ...@group.calendar.google.com for one made inside Google Calendar. So "primary" is refused:
# for HIS it would mean the robot's own calendar, which no doctor can see.
CALENDAR_ID_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _looks_like_calendar_id(value: str) -> str:
    if not CALENDAR_ID_PATTERN.match(value):
        raise ValueError(
            "Paste the Calendar ID from Google Calendar's settings, "
            "e.g. name@gmail.com or …@group.calendar.google.com"
        )
    return value


CalendarId = Annotated[
    str,
    StringConstraints(strip_whitespace=True, max_length=255),  # 255 = the column's length
    AfterValidator(_looks_like_calendar_id),
]


class CalendarWrite(BaseModel):
    model_config = ConfigDict(extra="forbid")

    calendar_id: CalendarId


class CalendarRead(BaseModel):
    calendar_id: str | None  # empty until the doctor saves one
    sync_enabled: bool  # false when the server has no Google key: nothing goes to Google
    share_with: str | None  # the robot's email to share the calendar with; null if sync is off

    @classmethod
    def from_doctor(cls, doctor: Doctor) -> Self:
        return cls(
            calendar_id=doctor.google_calendar_id,
            sync_enabled=google_calendar.is_enabled(),
            share_with=google_calendar.robot_email(),
        )
