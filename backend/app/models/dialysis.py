from __future__ import annotations

import enum
from datetime import date, datetime, time
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Identity,
    Numeric,
    String,
    Text,
    Time,
    UniqueConstraint,
    func,
    true,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enum_column import text_enum

if TYPE_CHECKING:
    from app.models.doctor import Doctor
    from app.models.doctor_decision import DoctorDecision
    from app.models.patient import Patient


class MachineStatus(enum.StrEnum):
    AVAILABLE = "available"
    MAINTENANCE = "maintenance"
    RETIRED = "retired"


class DayOfWeek(enum.StrEnum):
    """In the order of date.weekday(): Monday is 0."""

    MONDAY = "monday"
    TUESDAY = "tuesday"
    WEDNESDAY = "wednesday"
    THURSDAY = "thursday"
    FRIDAY = "friday"
    SATURDAY = "saturday"
    SUNDAY = "sunday"

    @classmethod
    def of_date(cls, day: date) -> DayOfWeek:
        """The weekday of a date, e.g. 2027-03-01 -> MONDAY."""
        return list(cls)[day.weekday()]

    @property
    def number(self) -> int:
        """0 = Monday ... 6 = Sunday (like date.weekday()), for sorting Monday first."""
        return list(DayOfWeek).index(self)


class SessionStatus(enum.StrEnum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    MISSED = "missed"
    CANCELLED = "cancelled"


class DialysisMachine(Base):
    __tablename__ = "dialysis_machines"

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    serial_number: Mapped[str] = mapped_column(String(100), unique=True)
    model: Mapped[str] = mapped_column(String(100))
    station_number: Mapped[int | None]  # empty when the machine is not at a station
    status: Mapped[MachineStatus] = mapped_column(
        text_enum(MachineStatus, "status", 20), server_default=MachineStatus.AVAILABLE
    )


class DialysisSchedule(Base):
    """A patient's repeating dialysis plan, e.g. Saturday, Monday and Wednesday at 09:00."""

    __tablename__ = "dialysis_schedules"
    __table_args__ = (
        CheckConstraint("duration_minutes > 0", name="duration_positive"),
        CheckConstraint("end_date >= start_date", name="ends_after_start"),
        # id is already unique. This pair only exists so a session can point at both columns.
        UniqueConstraint("id", "patient_id", name="uq_dialysis_schedules_id_patient_id"),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    # Empty after the patient is deleted: the schedule stays as history (SET NULL).
    patient_id: Mapped[int | None] = mapped_column(
        ForeignKey("patients.user_id", ondelete="SET NULL"), index=True
    )
    doctor_id: Mapped[int] = mapped_column(
        ForeignKey("doctors.user_id", ondelete="RESTRICT"), index=True
    )
    # The doctor's dialysis decision. UNIQUE: one decision gives one schedule only.
    decision_id: Mapped[int] = mapped_column(
        ForeignKey("doctor_decisions.id", ondelete="RESTRICT"), unique=True
    )
    start_time: Mapped[time] = mapped_column(Time)
    duration_minutes: Mapped[int]
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date)  # empty = no planned end
    is_active: Mapped[bool] = mapped_column(Boolean, server_default=true())
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    patient: Mapped[Patient | None] = relationship()
    doctor: Mapped[Doctor] = relationship()
    decision: Mapped[DoctorDecision] = relationship()
    days: Mapped[list[DialysisScheduleDay]] = relationship(
        cascade="all, delete-orphan", passive_deletes=True
    )


class DialysisScheduleDay(Base):
    """One row per weekday of a schedule (days_of_week is multivalued in the ERD)."""

    __tablename__ = "dialysis_schedule_days"

    schedule_id: Mapped[int] = mapped_column(
        ForeignKey("dialysis_schedules.id", ondelete="CASCADE"), primary_key=True
    )
    day_of_week: Mapped[DayOfWeek] = mapped_column(
        text_enum(DayOfWeek, "day_of_week", 10), primary_key=True
    )


class DialysisSession(Base):
    """One dialysis treatment. Has no schedule when it was not planned, e.g. an emergency."""

    __tablename__ = "dialysis_sessions"
    __table_args__ = (
        # Both columns together: a session's patient must be the patient of its schedule.
        # PostgreSQL skips this check when schedule_id or patient_id is empty.
        # ON UPDATE CASCADE: when a deleted patient's schedule gets patient_id = NULL,
        # its sessions get NULL in the same step.
        # Named by hand: the naming convention would give it the same name as the
        # schedule_id FK below (both start with schedule_id).
        ForeignKeyConstraint(
            ["schedule_id", "patient_id"],
            ["dialysis_schedules.id", "dialysis_schedules.patient_id"],
            ondelete="RESTRICT",
            onupdate="CASCADE",
            name="fk_dialysis_sessions_schedule_id_patient_id_dialysis_schedules",
        ),
        # One schedule never has two sessions on the same day.
        UniqueConstraint(
            "schedule_id", "session_date", name="uq_dialysis_sessions_schedule_id_session_date"
        ),
        # A booked or done session always has its machine and times, so the
        # machine overlap check always has something to compare.
        CheckConstraint(
            "status NOT IN ('scheduled', 'completed')"
            " OR (machine_id IS NOT NULL AND started_at IS NOT NULL AND ended_at IS NOT NULL)",
            name="booked_has_machine_and_times",
        ),
        # A completed session has all its measurements.
        CheckConstraint(
            "status <> 'completed'"
            " OR (pre_weight_kg IS NOT NULL AND post_weight_kg IS NOT NULL"
            " AND pre_bp_systolic IS NOT NULL AND pre_bp_diastolic IS NOT NULL"
            " AND post_bp_systolic IS NOT NULL AND post_bp_diastolic IS NOT NULL)",
            name="completed_has_measurements",
        ),
        CheckConstraint("ended_at > started_at", name="ends_after_start"),
        CheckConstraint("pre_weight_kg > 0 AND post_weight_kg > 0", name="weights_positive"),
        CheckConstraint("fluid_removed_ml >= 0", name="fluid_removed_not_negative"),
        CheckConstraint("pre_bp_systolic > pre_bp_diastolic", name="pre_bp_valid"),
        CheckConstraint("post_bp_systolic > post_bp_diastolic", name="post_bp_valid"),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    # Its own FK as well: the pair FK above is not checked once patient_id is empty
    # (deleted patient), but the schedule must still exist.
    schedule_id: Mapped[int | None] = mapped_column(
        ForeignKey("dialysis_schedules.id", ondelete="RESTRICT"), index=True
    )
    # Empty after the patient is deleted: the session stays as history (SET NULL).
    patient_id: Mapped[int | None] = mapped_column(
        ForeignKey("patients.user_id", ondelete="SET NULL"), index=True
    )
    doctor_id: Mapped[int] = mapped_column(  # the supervising doctor
        ForeignKey("doctors.user_id", ondelete="RESTRICT"), index=True
    )
    machine_id: Mapped[int | None] = mapped_column(
        ForeignKey("dialysis_machines.id", ondelete="RESTRICT"), index=True
    )
    session_date: Mapped[date] = mapped_column(Date)
    status: Mapped[SessionStatus] = mapped_column(
        text_enum(SessionStatus, "status", 20), server_default=SessionStatus.SCHEDULED
    )
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # "pre" = before the session, "post" = after it. Blood pressure (bp) is in mmHg.
    pre_weight_kg: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
    post_weight_kg: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
    pre_bp_systolic: Mapped[int | None]
    pre_bp_diastolic: Mapped[int | None]
    post_bp_systolic: Mapped[int | None]
    post_bp_diastolic: Mapped[int | None]
    fluid_removed_ml: Mapped[int | None]
    notes: Mapped[str | None] = mapped_column(Text)

    # foreign_keys: setting session.schedule fills schedule_id only. Set the patient as well;
    # the database refuses the session if the two patients differ.
    schedule: Mapped[DialysisSchedule | None] = relationship(foreign_keys=[schedule_id])
    patient: Mapped[Patient | None] = relationship()
    doctor: Mapped[Doctor] = relationship()
    machine: Mapped[DialysisMachine | None] = relationship()
