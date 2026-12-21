from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Identity, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.patient import Patient
    from app.models.user import User


class ActivityLog(Base):
    """Who did what, and when. The entry stays when the user or patient is deleted."""

    __tablename__ = "activity_logs"

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    user_id: Mapped[int | None] = mapped_column(  # who did it
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )
    patient_id: Mapped[int | None] = mapped_column(  # the patient it concerns, if any
        ForeignKey("patients.user_id", ondelete="SET NULL"), index=True
    )
    action: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped[User | None] = relationship()
    patient: Mapped[Patient | None] = relationship()
