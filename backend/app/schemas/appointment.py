"""Request shapes for listing, booking and changing visits (appointments).

Responses reuse AppointmentRead from app/schemas/patient_history.py (one shape for a visit).
Times must carry a time zone (e.g. 2027-03-01T09:00:00+02:00), so they are never ambiguous.
"""

from datetime import date
from typing import Annotated

from fastapi import Query
from pydantic import BaseModel, ConfigDict, StringConstraints

from app.models.appointment import AppointmentStatus
from app.schemas.availability import BookingTime
from app.schemas.employee import Money

Notes = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]
Outcome = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5000)]

# Filters of every visit list: ?from=2026-12-21&to=2026-12-27&status=booked&status=completed
# Hospital (Cairo) dates, both days included. Each one is optional: left out = no limit.
VisitsFrom = Annotated[date | None, Query(alias="from")]
VisitsTo = Annotated[date | None, Query(alias="to")]
VisitStatuses = Annotated[list[AppointmentStatus] | None, Query(alias="status")]


class ConsultationCreate(BaseModel):
    """Book a consultation. scheduled_at must be one of the doctor's free slots."""

    model_config = ConfigDict(extra="forbid")

    doctor_id: int
    scheduled_at: BookingTime
    # Staff / admin only (required): the patient they book for. A patient books for
    # themselves (id from the access token) and must leave it out, else 422.
    patient_id: int | None = None
    notes: Notes | None = None


class FollowUpCreate(BaseModel):
    """The doctor books a follow-up of one of his completed visits (the visit id is in the URL)."""

    model_config = ConfigDict(extra="forbid")

    scheduled_at: BookingTime
    notes: Notes | None = None


class AppointmentReschedule(BaseModel):
    model_config = ConfigDict(extra="forbid")

    scheduled_at: BookingTime


class AppointmentComplete(BaseModel):
    """The doctor closes the visit. outcome is required (DB CHECK: completed <=> outcome)."""

    model_config = ConfigDict(extra="forbid")

    outcome: Outcome
    price_paid: Money | None = None  # EGP
    notes: Notes | None = None  # replaces the old notes when given
