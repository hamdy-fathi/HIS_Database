"""Request / response shapes for /contact-inquiries."""

from datetime import datetime
from typing import Annotated, Self

from pydantic import BaseModel, ConfigDict, StringConstraints

from app.models.contact_inquiry import ContactInquiry, InquiryStatus
from app.schemas.employee import NewEmail
from app.schemas.user import FullName, Phone

Message = Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=2000)]


# ---------- input ----------


class ContactInquiryCreate(BaseModel):
    """The public contact form. The visitor has no account, so their details come with it."""

    model_config = ConfigDict(extra="forbid")  # e.g. "status" or "handled_by_id" -> 422

    full_name: FullName
    email: NewEmail
    phone: Phone | None = None
    message: Message


class ContactInquiryUpdate(BaseModel):
    """An employee moves the inquiry along: new -> in_progress -> resolved."""

    model_config = ConfigDict(extra="forbid")

    status: InquiryStatus


# ---------- output ----------


class ContactInquiryRead(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str | None
    message: str
    status: InquiryStatus
    # The employee who last changed the status. None while the inquiry is still new.
    handled_by_id: int | None
    handled_by_name: str | None
    created_at: datetime

    @classmethod
    def from_inquiry(cls, inquiry: ContactInquiry) -> Self:
        handler = inquiry.handled_by
        return cls(
            id=inquiry.id,
            full_name=inquiry.full_name,
            email=inquiry.email,
            phone=inquiry.phone,
            message=inquiry.message,
            status=inquiry.status,
            handled_by_id=inquiry.handled_by_id,
            handled_by_name=handler.full_name if handler is not None else None,
            created_at=inquiry.created_at,
        )
