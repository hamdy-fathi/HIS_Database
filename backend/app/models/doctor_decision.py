from __future__ import annotations

import enum
from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Identity,
    SmallInteger,
    String,
    Text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enum_column import text_enum

if TYPE_CHECKING:
    from app.models.appointment import Appointment


class DecisionType(enum.StrEnum):
    DIALYSIS = "dialysis"
    OPERATION = "operation"


class DoctorDecision(Base):
    """What the doctor decided at a completed visit: dialysis N times a week, or an operation.

    The patient and the doctor are read through the visit (appointment), not copied here.
    A decision is used once: decision_id is UNIQUE in dialysis_schedules and in operations.
    """

    __tablename__ = "doctor_decisions"
    __table_args__ = (
        CheckConstraint("sessions_per_week BETWEEN 1 AND 7", name="sessions_per_week_1_to_7"),
        CheckConstraint("duration_minutes > 0", name="duration_positive"),
        # A dialysis decision has only the dialysis columns; an operation only its name.
        CheckConstraint(
            "(decision_type = 'dialysis'"
            " AND sessions_per_week IS NOT NULL AND duration_minutes IS NOT NULL"
            " AND end_date IS NOT NULL AND operation_name IS NULL)"
            " OR (decision_type = 'operation'"
            " AND operation_name IS NOT NULL AND sessions_per_week IS NULL"
            " AND duration_minutes IS NULL AND end_date IS NULL)",
            name="columns_match_type",
        ),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    # The completed visit where the doctor decided.
    appointment_id: Mapped[int] = mapped_column(
        ForeignKey("appointments.id", ondelete="RESTRICT"), index=True
    )
    decision_type: Mapped[DecisionType] = mapped_column(
        text_enum(DecisionType, "decision_type", 20)
    )
    # Dialysis only:
    sessions_per_week: Mapped[int | None] = mapped_column(SmallInteger)  # sessions / week
    duration_minutes: Mapped[int | None]  # minutes, length of one session
    end_date: Mapped[date | None] = mapped_column(Date)  # last day of dialysis
    # Operation only:
    operation_name: Mapped[str | None] = mapped_column(String(150))
    notes: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    appointment: Mapped[Appointment] = relationship()
