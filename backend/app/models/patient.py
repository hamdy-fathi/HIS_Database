from __future__ import annotations

import enum
from typing import TYPE_CHECKING

from sqlalchemy import Enum, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.user import User


class BloodType(enum.StrEnum):
    A_POS = "A+"
    A_NEG = "A-"
    B_POS = "B+"
    B_NEG = "B-"
    AB_POS = "AB+"
    AB_NEG = "AB-"
    O_POS = "O+"
    O_NEG = "O-"


class Patient(Base):
    """Subtype of users: the patient-only columns."""

    __tablename__ = "patients"

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    address: Mapped[str | None] = mapped_column(String(255))
    emergency_phone: Mapped[str | None] = mapped_column(String(20))
    blood_type: Mapped[BloodType | None] = mapped_column(
        Enum(
            BloodType,
            name="blood_type",
            native_enum=False,
            create_constraint=True,
            length=3,
            values_callable=lambda e: [m.value for m in e],  # store "A+", not "A_POS"
        )
    )
    # The employee who registered the patient. Taken from the access token, never the body.
    registered_by_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )

    # Two FKs to users -> each relationship must say which one it uses.
    user: Mapped[User] = relationship(back_populates="patient", foreign_keys=[user_id])
    registered_by: Mapped[User | None] = relationship(foreign_keys=[registered_by_id])
