"""Request shape for a doctor's decision (doctor_decisions). Response: DoctorDecisionRead.

Two shapes, chosen by decision_type, so each one has exactly the columns the DB CHECK
columns_match_type allows. A wrong mix gives 422 here instead of a 500 from the database.
"""

from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, StringConstraints

from app.core.config import HOSPITAL_TIMEZONE
from app.models.doctor_decision import DecisionType
from app.schemas.appointment import Notes
from app.schemas.availability import BookingDay

MINUTES_PER_DAY = 24 * 60


def _after_today(value: date) -> date:
    """Today in the hospital (Cairo), not in the server's own time zone."""
    if value <= datetime.now(HOSPITAL_TIMEZONE).date():
        raise ValueError("end_date must be after today")
    return value


OperationName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=2, max_length=150)
]


class DialysisDecisionCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    decision_type: Literal[DecisionType.DIALYSIS]
    sessions_per_week: int = Field(ge=1, le=7)  # sessions / week, same as the DB CHECK
    duration_minutes: int = Field(gt=0, le=MINUTES_PER_DAY)  # minutes, one session
    # Last day of dialysis: after today, at most MAX_BOOKING_DAYS_AHEAD (365) days ahead (T4),
    # so one schedule creates at most 366 sessions (today + 365 days, one a day).
    end_date: Annotated[BookingDay, AfterValidator(_after_today)]
    notes: Notes | None = None


class OperationDecisionCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    decision_type: Literal[DecisionType.OPERATION]
    operation_name: OperationName
    notes: Notes | None = None


# Pydantic reads decision_type first and then checks the body against that one shape only.
DecisionCreate = Annotated[
    DialysisDecisionCreate | OperationDecisionCreate, Field(discriminator="decision_type")
]
