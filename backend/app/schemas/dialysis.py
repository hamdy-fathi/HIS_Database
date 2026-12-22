"""Request / response shapes for dialysis (T4): a schedule made from a doctor's decision,
an emergency session, recording a session, and the day list for the nurses.

Session responses reuse DialysisSessionRead (app/schemas/patient_history.py).
Units: weights in kg, blood pressure (bp) in mmHg, fluid in mL, durations in minutes.
Date-times need a time zone (e.g. 2027-03-01T09:00:00+02:00). start_time is hospital time
(Africa/Cairo) WITHOUT a time zone, like the TIME column.
"""

from collections.abc import Sequence
from datetime import UTC, date, datetime, time, timedelta
from decimal import Decimal
from typing import Annotated, Any, Self

from fastapi import Query
from pydantic import AfterValidator, AwareDatetime, BaseModel, ConfigDict, Field, model_validator

from app.core.config import EMERGENCY_SESSION_MAX_HOURS_AWAY, HOSPITAL_TIMEZONE
from app.models.dialysis import DayOfWeek, DialysisSchedule, DialysisSession
from app.schemas.appointment import Notes
from app.schemas.availability import BookingDay, LocalTime
from app.schemas.decision import MINUTES_PER_DAY
from app.schemas.patient_history import DialysisSessionRead

# Far above any real session; only stops absurd values (and an INTEGER overflow -> 500). Unit: mL.
MAX_FLUID_REMOVED_ML = 20_000

# Same limits as the column NUMERIC(5, 2) + CHECK weights_positive. Unit: kg.
Weight = Annotated[Decimal, Field(gt=0, max_digits=5, decimal_places=2)]
# A real blood pressure is far below 300 mmHg. Unit: mmHg.
BloodPressure = Annotated[int, Field(gt=0, le=300)]

# ?date=2027-03-01 of the nurses' day list. Hospital date, at most 365 days ahead.
# ?date=2026-12-23: one hospital date (the nurses' day list). The same as ?from=X&to=X.
SessionsDay = Annotated[date | None, Query(alias="date")]


def _not_in_the_past(day: date) -> date:
    """Today in the hospital (Cairo) is allowed: sessions later today are still created."""
    if day < datetime.now(HOSPITAL_TIMEZONE).date():
        raise ValueError("start_date can't be in the past")
    return day


def _near_now(value: datetime) -> datetime:
    """An emergency is now: its start may be at most EMERGENCY_SESSION_MAX_HOURS_AWAY away."""
    if abs(value - datetime.now(UTC)) > timedelta(hours=EMERGENCY_SESSION_MAX_HOURS_AWAY):
        raise ValueError(f"Must be within {EMERGENCY_SESSION_MAX_HOURS_AWAY} hours of now")
    return value


# ---------- input ----------


class DialysisScheduleCreate(BaseModel):
    """Pick the days of a dialysis decision. The system then creates every session."""

    model_config = ConfigDict(extra="forbid")

    decision_id: int
    # Exactly the decision's sessions_per_week days (checked in the service: needs the decision).
    days_of_week: list[DayOfWeek] = Field(min_length=1, max_length=7)
    start_time: LocalTime  # hospital time, on a :00 / :30 mark, same for every day
    start_date: Annotated[BookingDay, AfterValidator(_not_in_the_past)]
    # Staff / admin only (required): the patient they book for. A patient books for
    # themselves (id from the access token) and must leave it out, else 422.
    patient_id: int | None = None

    @model_validator(mode="after")
    def _days_are_different(self) -> Self:
        if len(set(self.days_of_week)) != len(self.days_of_week):
            raise ValueError("Each day may appear only once in days_of_week")
        return self


class EmergencySessionCreate(BaseModel):
    """A session without a decision or a schedule. Recorded later with the same /complete."""

    model_config = ConfigDict(extra="forbid")

    patient_id: int
    started_at: Annotated[AwareDatetime, AfterValidator(_near_now)]
    duration_minutes: int = Field(gt=0, le=MINUTES_PER_DAY)  # minutes
    # Staff only (required): the supervising doctor. A doctor supervises it himself and
    # must leave it out, else 422.
    doctor_id: int | None = None
    notes: Notes | None = None


class DialysisSessionComplete(BaseModel):
    """The nurse (or doctor) records what really happened. All required (G15) but fluid, notes."""

    model_config = ConfigDict(extra="forbid")

    started_at: AwareDatetime  # the real start, on the session's date
    ended_at: AwareDatetime  # the real end, not in the future
    pre_weight_kg: Weight
    post_weight_kg: Weight
    pre_bp_systolic: BloodPressure
    pre_bp_diastolic: BloodPressure
    post_bp_systolic: BloodPressure
    post_bp_diastolic: BloodPressure
    fluid_removed_ml: int | None = Field(default=None, ge=0, le=MAX_FLUID_REMOVED_ML)
    notes: Notes | None = None  # replaces the old notes when given

    @model_validator(mode="after")
    def _values_make_sense(self) -> Self:
        # Same rules as the DB CHECKs (ends_after_start, pre_bp_valid, post_bp_valid):
        # here they give 422 instead of a 500.
        if self.ended_at <= self.started_at:
            raise ValueError("ended_at must be after started_at")
        if self.ended_at > datetime.now(UTC):
            raise ValueError("ended_at can't be in the future: record the session after it ends")
        if self.pre_bp_systolic <= self.pre_bp_diastolic:
            raise ValueError("pre_bp_systolic must be higher than pre_bp_diastolic")
        if self.post_bp_systolic <= self.post_bp_diastolic:
            raise ValueError("post_bp_systolic must be higher than post_bp_diastolic")
        return self


# ---------- output ----------


class DialysisScheduleRead(BaseModel):
    """A schedule, as listed. DialysisScheduleWithSessionsRead adds its sessions."""

    id: int
    decision_id: int
    patient_id: int | None  # None = the patient's record was deleted; the schedule stays
    patient_name: str | None
    doctor_id: int  # the supervising doctor (the doctor of the decision)
    doctor_name: str
    days_of_week: list[DayOfWeek]  # Monday first
    start_time: time  # hospital local time
    duration_minutes: int  # minutes, one session
    start_date: date
    end_date: date | None
    is_active: bool  # false = ended early
    created_at: datetime

    @classmethod
    def from_schedule(cls, schedule: DialysisSchedule) -> Self:
        return cls(**_schedule_fields(schedule))


class DialysisScheduleWithSessionsRead(DialysisScheduleRead):
    sessions: list[DialysisSessionRead]  # by date

    @classmethod
    def with_sessions(cls, schedule: DialysisSchedule, sessions: Sequence[DialysisSession]) -> Self:
        return cls(
            **_schedule_fields(schedule),
            sessions=[DialysisSessionRead.from_session(session) for session in sessions],
        )


def _schedule_fields(schedule: DialysisSchedule) -> dict[str, Any]:
    days = sorted((day.day_of_week for day in schedule.days), key=lambda day: day.number)
    return {
        "id": schedule.id,
        "decision_id": schedule.decision_id,
        "patient_id": schedule.patient_id,
        "patient_name": schedule.patient.user.full_name if schedule.patient else None,
        "doctor_id": schedule.doctor_id,
        "doctor_name": schedule.doctor.user.full_name,
        "days_of_week": days,
        "start_time": schedule.start_time,
        "duration_minutes": schedule.duration_minutes,
        "start_date": schedule.start_date,
        "end_date": schedule.end_date,
        "is_active": schedule.is_active,
        "created_at": schedule.created_at,
    }
