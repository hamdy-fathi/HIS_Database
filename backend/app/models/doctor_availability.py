from __future__ import annotations

from datetime import time
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, ForeignKey, Identity, Time
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.dialysis import DayOfWeek
from app.models.enum_column import text_enum

if TYPE_CHECKING:
    from app.models.doctor import Doctor


class DoctorAvailability(Base):
    """One weekly window when a doctor is in the hospital, e.g. Monday 09:00-14:00.

    Visits and dialysis sessions are booked only inside these windows.
    Times are hospital local time (Africa/Cairo). Two windows of one doctor on the same day
    must not overlap: the service checks that (no EXCLUDE constraint, decision D6).
    """

    __tablename__ = "doctor_availability"
    __table_args__ = (CheckConstraint("end_time > start_time", name="ends_after_start"),)

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    # CASCADE: the hours are not history, they go with the doctor.
    doctor_id: Mapped[int] = mapped_column(
        ForeignKey("doctors.user_id", ondelete="CASCADE"), index=True
    )
    day_of_week: Mapped[DayOfWeek] = mapped_column(text_enum(DayOfWeek, "day_of_week", 10))
    start_time: Mapped[time] = mapped_column(Time)
    end_time: Mapped[time] = mapped_column(Time)

    doctor: Mapped[Doctor] = relationship()
