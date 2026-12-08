from __future__ import annotations

import enum
from datetime import date
from typing import TYPE_CHECKING

from sqlalchemy import CHAR, CheckConstraint, Date, Enum, Identity, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.mixins import TimestampMixin

if TYPE_CHECKING:
    from app.models.auth import AuthAccount
    from app.models.doctor import Doctor
    from app.models.patient import Patient
    from app.models.staff import Staff


class UserRole(enum.StrEnum):
    PATIENT = "patient"
    DOCTOR = "doctor"
    STAFF = "staff"
    ADMIN = "admin"


class Sex(enum.StrEnum):
    MALE = "male"
    FEMALE = "female"


class User(TimestampMixin, Base):
    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("length(btrim(full_name)) > 0", name="full_name_not_blank"),
        CheckConstraint("nid ~ '^[0-9]{14}$'", name="nid_14_digits"),
        CheckConstraint("birth_date >= DATE '1900-01-01'", name="birth_date_after_1900"),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    role: Mapped[UserRole] = mapped_column(
        Enum(
            UserRole,
            name="user_role",
            native_enum=False,
            create_constraint=True,
            length=20,
            values_callable=lambda e: [m.value for m in e],
        )
    )
    full_name: Mapped[str] = mapped_column(String(150))
    nid: Mapped[str] = mapped_column(CHAR(14), unique=True)
    sex: Mapped[Sex] = mapped_column(
        Enum(
            Sex,
            name="sex",
            native_enum=False,
            create_constraint=True,
            length=10,
            values_callable=lambda e: [m.value for m in e],
        )
    )
    birth_date: Mapped[date] = mapped_column(Date)
    phone: Mapped[str] = mapped_column(String(20))
    photo_key: Mapped[str | None] = mapped_column(String(64))

    # 1 user <-> 0..1 of each. Deleting the user deletes these rows (DB CASCADE).
    auth_account: Mapped[AuthAccount | None] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True, uselist=False
    )
    patient: Mapped[Patient | None] = relationship(
        back_populates="user",
        foreign_keys="Patient.user_id",  # patients has 2 FKs to users, pick the shared key
        cascade="all, delete-orphan",
        passive_deletes=True,
        uselist=False,
    )
    doctor: Mapped[Doctor | None] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True, uselist=False
    )
    staff: Mapped[Staff | None] = relationship(
        back_populates="user", cascade="all, delete-orphan", passive_deletes=True, uselist=False
    )

    @property
    def has_photo(self) -> bool:
        return self.photo_key is not None
