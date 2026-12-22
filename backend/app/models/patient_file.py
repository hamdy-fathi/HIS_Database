from __future__ import annotations

import enum
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, Identity, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.models.enum_column import text_enum

if TYPE_CHECKING:
    from app.models.patient import Patient
    from app.models.user import User


class FileKind(enum.StrEnum):
    SCAN = "scan"
    REPORT = "report"
    REFERRAL = "referral"
    OTHER = "other"


class PatientFile(Base):
    """A document about a patient. The file itself is on disk; this row says where and what."""

    __tablename__ = "patient_files"

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    # Empty after the patient is deleted: the row and the file on disk stay (SET NULL, D16).
    patient_id: Mapped[int | None] = mapped_column(
        ForeignKey("patients.user_id", ondelete="SET NULL"), index=True
    )
    uploaded_by_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )
    file_path: Mapped[str] = mapped_column(String(255))
    file_kind: Mapped[FileKind] = mapped_column(text_enum(FileKind, "file_kind", 20))
    original_filename: Mapped[str] = mapped_column(String(255))
    mime_type: Mapped[str] = mapped_column(String(100))
    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    patient: Mapped[Patient | None] = relationship()
    uploaded_by: Mapped[User | None] = relationship()
