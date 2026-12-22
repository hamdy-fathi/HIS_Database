"""Google Calendar: write a doctor's visits into their own Google Calendar (one-way sync).

HIS signs in to Google as a service account: a robot Google account whose JSON key file is
GOOGLE_CALENDAR_KEY_FILE in .env. Each doctor shares their calendar with the robot's email and
lets it "Make changes to events". HIS only writes: nothing is read back, so an event moved by
hand in Google does not move the visit in HIS.

Pure helpers: no database. Every failure (Google down, calendar not shared, bad key) is a
CalendarError. Another calendar service would replace ONLY this file; the services stay the same.
"""

from dataclasses import dataclass
from datetime import datetime
from functools import cache
from typing import Any
from urllib.parse import quote

import requests
from google.auth.exceptions import GoogleAuthError
from google.auth.transport.requests import AuthorizedSession
from google.oauth2.service_account import Credentials

from app.core.config import HOSPITAL_TIMEZONE, settings

# Events only: the robot can't read or change a calendar's settings or who it is shared with.
SCOPES = ["https://www.googleapis.com/auth/calendar.events"]
CALENDARS_URL = "https://www.googleapis.com/calendar/v3/calendars"
# The longest one request waits for Google, so a slow Google can't hang a booking. Unit: seconds.
TIMEOUT_SECONDS = 10
# Google's answer when the event isn't in that calendar (404) or was deleted (410).
GONE_STATUSES = {404, 410}
# The robot's access on a calendar that lets it add, move and delete events.
WRITE_ROLES = {"writer", "owner"}


class CalendarError(Exception):
    """Google refused the request, or couldn't be reached in time."""


@dataclass(frozen=True)
class CalendarEvent:
    title: str
    details: str
    starts_at: datetime  # with a time zone
    ends_at: datetime


def is_enabled() -> bool:
    """False when .env has no key file: then nothing is ever sent to Google."""
    return settings.google_calendar_key_file is not None


def check_key_file() -> None:
    """Read the key file now, at server start: a broken file stops the server with a clear
    error, instead of failing quietly at the first booking."""
    if is_enabled():
        _credentials()


def robot_email() -> str | None:
    """The email a doctor shares their calendar with. None when the sync is off."""
    return _credentials().service_account_email if is_enabled() else None


def can_write_to(calendar_id: str) -> bool:
    """True if the robot may add events to this calendar.

    False if the calendar doesn't exist or isn't shared with the robot (Google answers 404),
    or is shared only to see events. Asks Google for the robot's role, not for any event.
    """
    response = _send(
        "GET", _events_url(calendar_id), params={"maxResults": 1, "fields": "accessRole"}
    )
    if response.status_code == 404:
        return False
    _check(response)
    return response.json().get("accessRole") in WRITE_ROLES


def create_event(calendar_id: str, event: CalendarEvent) -> str:
    """Add the event to the calendar. Returns the id Google gave it."""
    response = _send("POST", _events_url(calendar_id), json=_google_event(event))
    _check(response)
    return response.json()["id"]


def update_event(calendar_id: str, event_id: str, event: CalendarEvent) -> bool:
    """Change the event's time and text. False if the event isn't in this calendar anymore."""
    response = _send("PATCH", _event_url(calendar_id, event_id), json=_google_event(event))
    if response.status_code in GONE_STATUSES:
        return False
    _check(response)
    return True


def delete_event(calendar_id: str, event_id: str) -> None:
    """Remove the event. Already gone (e.g. deleted by hand in Google) counts as removed."""
    response = _send("DELETE", _event_url(calendar_id, event_id))
    if response.status_code not in GONE_STATUSES:
        _check(response)


def _google_event(event: CalendarEvent) -> dict[str, Any]:
    """The event in Google's format (Calendar API v3, the Events resource)."""
    return {
        "summary": event.title,
        "description": event.details,
        # timeZone: the zone Google shows the time in. The time itself already has its offset.
        "start": {"dateTime": event.starts_at.isoformat(), "timeZone": HOSPITAL_TIMEZONE.key},
        "end": {"dateTime": event.ends_at.isoformat(), "timeZone": HOSPITAL_TIMEZONE.key},
        # If someone deleted the event by hand and Google still keeps it as deleted,
        # moving the visit brings the event back.
        "status": "confirmed",
    }


def _send(method: str, url: str, **options: Any) -> requests.Response:
    """One request to Google, signed in as the robot. AuthorizedSession adds the access token
    and gets a new one when it expires. A network or sign-in problem becomes a CalendarError."""
    try:
        with AuthorizedSession(_credentials(), refresh_timeout=TIMEOUT_SECONDS) as session:
            return session.request(method, url, timeout=TIMEOUT_SECONDS, **options)
    except (GoogleAuthError, requests.RequestException) as error:
        raise CalendarError(f"Couldn't reach Google Calendar: {error}") from error


def _check(response: requests.Response) -> None:
    """CalendarError with Google's own reason, unless the request worked."""
    if not response.ok:
        reason = response.text[:300]  # Google's error JSON, cut short for the log
        raise CalendarError(f"Google Calendar answered {response.status_code}: {reason}")


def _events_url(calendar_id: str) -> str:
    # quote: calendar IDs contain "@" and sometimes "#", which must be escaped in a URL.
    return f"{CALENDARS_URL}/{quote(calendar_id, safe='')}/events"


def _event_url(calendar_id: str, event_id: str) -> str:
    return f"{_events_url(calendar_id)}/{quote(event_id, safe='')}"


@cache
def _credentials() -> Credentials:
    """The robot's sign-in, read from the key file once. It keeps its token between requests."""
    return Credentials.from_service_account_file(
        str(settings.google_calendar_key_file), scopes=SCOPES
    )
