from __future__ import annotations

import enum
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Identity, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enum_column import text_enum

if TYPE_CHECKING:
    from app.models.doctor import Doctor
    from app.models.doctor_decision import DoctorDecision
    from app.models.patient import Patient


class OperationStatus(enum.StrEnum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Operation(Base):
    """An operation on a patient, e.g. creating a fistula.

    Every operation needs at least one doctor in `team`. A foreign key can't check that,
    so the service that saves an operation must.
    """

    __tablename__ = "operations"

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    # Empty after the patient is deleted: the operation stays as history (SET NULL).
    patient_id: Mapped[int | None] = mapped_column(
        ForeignKey("patients.user_id", ondelete="SET NULL"), index=True
    )
    # The doctor's approval. UNIQUE: one decision gives one operation only.
    decision_id: Mapped[int] = mapped_column(
        ForeignKey("doctor_decisions.id", ondelete="RESTRICT"), unique=True
    )
    operation_name: Mapped[str] = mapped_column(String(150))
    scheduled_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[OperationStatus] = mapped_column(
        text_enum(OperationStatus, "status", 20), server_default=OperationStatus.SCHEDULED
    )
    outcome: Mapped[str | None] = mapped_column(Text)
    notes: Mapped[str | None] = mapped_column(Text)

    patient: Mapped[Patient | None] = relationship()
    decision: Mapped[DoctorDecision] = relationship()
    team: Mapped[list[OperationDoctor]] = relationship(
        back_populates="operation", cascade="all, delete-orphan", passive_deletes=True
    )


class OperationDoctor(Base):
    """Links operations and doctors (many-to-many), with the doctor's role in that operation."""

    __tablename__ = "operation_doctors"

    operation_id: Mapped[int] = mapped_column(
        ForeignKey("operations.id", ondelete="CASCADE"), primary_key=True
    )
    doctor_id: Mapped[int] = mapped_column(
        ForeignKey("doctors.user_id", ondelete="RESTRICT"), primary_key=True, index=True
    )
    team_role: Mapped[str] = mapped_column(String(100))  # e.g. "Lead surgeon"

    operation: Mapped[Operation] = relationship(back_populates="team")
    doctor: Mapped[Doctor] = relationship()
