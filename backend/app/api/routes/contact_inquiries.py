"""HTTP endpoints for /contact-inquiries.

Sending the contact form is public. Reading and handling the messages needs an admin or staff.
"""

from typing import Annotated

from fastapi import APIRouter, Query, status

from app.api.deps import DbSession, FrontDeskUser
from app.models.contact_inquiry import InquiryStatus
from app.schemas.contact_inquiry import (
    ContactInquiryCreate,
    ContactInquiryRead,
    ContactInquiryUpdate,
)
from app.schemas.page import DEFAULT_PAGE_SIZE, Page, PageNumber, PageSize
from app.services import contact_inquiry_service

router = APIRouter(prefix="/contact-inquiries", tags=["contact inquiries"])


@router.post("", status_code=status.HTTP_201_CREATED)
def create_contact_inquiry(data: ContactInquiryCreate, db: DbSession) -> ContactInquiryRead:
    """The public contact form: no sign-in, because visitors have no account."""
    return ContactInquiryRead.from_inquiry(contact_inquiry_service.create_inquiry(db, data))


@router.get("")
def list_contact_inquiries(
    db: DbSession,
    _employee: FrontDeskUser,
    page: PageNumber = 1,
    page_size: PageSize = DEFAULT_PAGE_SIZE,
    # Named status_filter here so it doesn't hide fastapi's `status`; the URL still says ?status=
    status_filter: Annotated[InquiryStatus | None, Query(alias="status")] = None,
) -> Page[ContactInquiryRead]:
    inquiries, total = contact_inquiry_service.list_inquiries(db, page, page_size, status_filter)
    return Page[ContactInquiryRead](
        items=[ContactInquiryRead.from_inquiry(inquiry) for inquiry in inquiries],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{inquiry_id}")
def get_contact_inquiry(
    inquiry_id: int, db: DbSession, _employee: FrontDeskUser
) -> ContactInquiryRead:
    return ContactInquiryRead.from_inquiry(contact_inquiry_service.get_inquiry(db, inquiry_id))


@router.patch("/{inquiry_id}")
def update_contact_inquiry_status(
    inquiry_id: int, data: ContactInquiryUpdate, db: DbSession, employee: FrontDeskUser
) -> ContactInquiryRead:
    # Who handled it comes from the access token, never from the request body.
    inquiry = contact_inquiry_service.set_inquiry_status(
        db, inquiry_id, data.status, employee_id=employee.user_id
    )
    return ContactInquiryRead.from_inquiry(inquiry)
