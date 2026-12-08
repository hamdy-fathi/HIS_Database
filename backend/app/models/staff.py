from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.user import User


class Staff(Base):
    """Subtype of users: nurses, receptionists and other employees."""

    __tablename__ = "staff"
    __table_args__ = (CheckConstraint("salary >= 0", name="salary_not_negative"),)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    salary: Mapped[Decimal] = mapped_column(Numeric(10, 2))  # EGP / month

    user: Mapped[User] = relationship(back_populates="staff")
