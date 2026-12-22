"""Contact form messages: a visitor sends one, employees read them and move them along.

The route already checked who the caller is. Knows nothing about HTTP.
"""

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session, joinedload

from app.core.errors import NotFoundError
from app.models.contact_inquiry import ContactInquiry, InquiryStatus
from app.models.user import User
from app.schemas.contact_inquiry import ContactInquiryCreate

INQUIRY_NOT_FOUND = "Inquiry not found"


def create_inquiry(db: Session, data: ContactInquiryCreate) -> ContactInquiry:
    """Save a message from the contact form. It starts as "new", with nobody handling it."""
    inquiry = ContactInquiry(
        full_name=data.full_name, email=data.email, phone=data.phone, message=data.message
    )
    db.add(inquiry)
    db.commit()
    return inquiry


def list_inquiries(
    db: Session, page: int, page_size: int, status: InquiryStatus | None
) -> tuple[list[ContactInquiry], int]:
    """Return one page of inquiries (newest first) and how many there are in total.

    status=None means every status.
    """
    filters = [] if status is None else [ContactInquiry.status == status]
    total = db.scalar(select(func.count()).select_from(ContactInquiry).where(*filters))
    inquiries = db.scalars(
        _select_inquiries()
        .where(*filters)
        .order_by(ContactInquiry.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()
    return list(inquiries), total or 0


def get_inquiry(db: Session, inquiry_id: int) -> ContactInquiry:
    inquiry = db.scalar(_select_inquiries().where(ContactInquiry.id == inquiry_id))
    if inquiry is None:
        raise NotFoundError(INQUIRY_NOT_FOUND)
    return inquiry


def set_inquiry_status(
    db: Session, inquiry_id: int, status: InquiryStatus, employee_id: int
) -> ContactInquiry:
    """Change the status. The employee who does it becomes the one handling it.

    Back to "new" means nobody is handling it any more.
    """
    inquiry = get_inquiry(db, inquiry_id)
    inquiry.status = status
    # Set the relationship, not just handled_by_id, so the response shows the new name.
    inquiry.handled_by = None if status == InquiryStatus.NEW else db.get(User, employee_id)
    db.commit()
    return inquiry


def _select_inquiries() -> Select[ContactInquiry]:
    """SELECT inquiries, with the handling employee loaded in the same query (for the name)."""
    return select(ContactInquiry).options(joinedload(ContactInquiry.handled_by))
