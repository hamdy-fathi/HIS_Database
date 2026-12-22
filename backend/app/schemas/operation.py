"""Request shapes for operations (T5): schedule one from a decision, reschedule it, add a doctor
to the team, mark it done / not done.

Responses reuse OperationRead (app/schemas/patient_history.py): one shape for an operation.
Times need a time zone (e.g. 2027-03-01T09:00:00+02:00). An operation only needs a time: no
doctor-hours check and no :00 / :30 rule (D12), unlike a clinic visit.
"""

from datetime import UTC, datetime
from typing import Annotated

from pydantic import AfterValidator, AwareDatetime, BaseModel, ConfigDict, StringConstraints

from app.schemas.appointment import Notes, Outcome
from app.schemas.availability import time_not_too_far_ahead
from app.schemas.decision import OperationName


def _in_the_future(value: datetime) -> datetime:
    if value <= datetime.now(UTC):
        raise ValueError("Must be in the future")
    return value


# The too-far check runs first: it is the one that stops a date overflow on huge dates.
OperationTime = Annotated[
    AwareDatetime, AfterValidator(time_not_too_far_ahead), AfterValidator(_in_the_future)
]
# Same length as the column operation_doctors.team_role (VARCHAR(100)).
TeamRole = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]


class OperationCreate(BaseModel):
    """Pick the time of an operation decision. The decision's doctor joins the team himself."""

    model_config = ConfigDict(extra="forbid")

    decision_id: int
    scheduled_at: OperationTime
    # Staff / admin only (required): the patient they book for. A patient books for
    # themselves (id from the access token) and must leave it out, else 422.
    patient_id: int | None = None


class OperationReschedule(BaseModel):
    model_config = ConfigDict(extra="forbid")

    scheduled_at: OperationTime


class OperationRename(BaseModel):
    """Fix the operation's name (it comes from the doctor's decision)."""

    model_config = ConfigDict(extra="forbid")

    operation_name: OperationName


class OperationTeamMemberAdd(BaseModel):
    model_config = ConfigDict(extra="forbid")

    doctor_id: int
    team_role: TeamRole  # free text, e.g. "Anesthetist"


class OperationClose(BaseModel):
    """Done (completed) or not done (cancelled). Both fields optional (plan 4.4)."""

    model_config = ConfigDict(extra="forbid")

    outcome: Outcome | None = None
    notes: Notes | None = None
