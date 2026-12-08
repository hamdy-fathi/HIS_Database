from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    false,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.user import User


class Doctor(Base):
    """Subtype of users: the doctor-only columns."""

    __tablename__ = "doctors"
    __table_args__ = (
        CheckConstraint("salary >= 0", name="salary_not_negative"),
        # Partial unique index: at most ONE row with is_manager = true in the whole table.
        Index(
            "uq_doctors_single_manager",
            "is_manager",
            unique=True,
            postgresql_where=text("is_manager"),
        ),
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    specialty: Mapped[str] = mapped_column(String(100))
    bio: Mapped[str | None] = mapped_column(Text)
    salary: Mapped[Decimal] = mapped_column(Numeric(10, 2))  # EGP / month
    is_manager: Mapped[bool] = mapped_column(Boolean, server_default=false())
    google_calendar_id: Mapped[str | None] = mapped_column(String(255))  # Phase 2

    user: Mapped[User] = relationship(back_populates="doctor")
