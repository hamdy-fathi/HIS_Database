from __future__ import annotations

import enum
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Identity, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enum_column import text_enum

if TYPE_CHECKING:
    from app.models.doctor import Doctor
    from app.models.patient import Patient
    from app.models.user import User


class AppointmentType(enum.StrEnum):
    CONSULTATION = "consultation"
    FOLLOW_UP = "follow_up"


class AppointmentStatus(enum.StrEnum):
    BOOKED = "booked"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Appointment(Base):
    """A patient's visit to a doctor. Never deleted: a visit that won't happen is cancelled."""

    __tablename__ = "appointments"
    __table_args__ = (
        CheckConstraint("ends_at > scheduled_at", name="ends_after_start"),
        CheckConstraint("price_paid >= 0", name="price_paid_not_negative"),
        # A completed visit has an outcome; a booked or cancelled one never does.
        CheckConstraint(
            "(status = 'completed') = (outcome IS NOT NULL)", name="outcome_only_when_completed"
        ),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    # Empty after the patient is deleted: the visit stays as history (SET NULL).
    patient_id: Mapped[int | None] = mapped_column(
        ForeignKey("patients.user_id", ondelete="SET NULL"), index=True
    )
    doctor_id: Mapped[int] = mapped_column(
        ForeignKey("doctors.user_id", ondelete="RESTRICT"), index=True
    )
    booked_by_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )
    # The original visit, when this one is a follow-up.
    follow_up_of_id: Mapped[int | None] = mapped_column(
        ForeignKey("appointments.id", ondelete="SET NULL"), index=True
    )
    scheduled_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    type: Mapped[AppointmentType] = mapped_column(text_enum(AppointmentType, "type", 20))
    status: Mapped[AppointmentStatus] = mapped_column(
        text_enum(AppointmentStatus, "status", 20), server_default=AppointmentStatus.BOOKED
    )
    price_paid: Mapped[Decimal | None] = mapped_column(Numeric(10, 2))  # EGP, empty until paid
    notes: Mapped[str | None] = mapped_column(Text)
    outcome: Mapped[str | None] = mapped_column(Text)  # the result of the visit
    google_event_id: Mapped[str | None] = mapped_column(String(255))
    booked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    patient: Mapped[Patient | None] = relationship()
    doctor: Mapped[Doctor] = relationship()
    booked_by: Mapped[User | None] = relationship()
    follow_up_of: Mapped[Appointment | None] = relationship(remote_side=[id])
