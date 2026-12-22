"""Reusable FastAPI dependencies: DB session, current user, role checks."""

from collections.abc import Callable
from typing import Annotated

from fastapi import Cookie, Depends
from sqlalchemy.orm import Session

from app.core.errors import ForbiddenError, UnauthorizedError
from app.core.security import AccessTokenPayload, decode_access_token
from app.database.session import get_db
from app.models.user import UserRole

DbSession = Annotated[Session, Depends(get_db)]


def get_current_user(
    access_token: Annotated[str | None, Cookie()] = None,
) -> AccessTokenPayload:
    """Read the access_token cookie and verify it. Stateless: no DB query. 401 if bad."""
    if access_token is None:
        raise UnauthorizedError("Not authenticated")
    return decode_access_token(access_token)


CurrentUser = Annotated[AccessTokenPayload, Depends(get_current_user)]


def require_roles(*roles: UserRole) -> Callable[[AccessTokenPayload], AccessTokenPayload]:
    """Dependency factory: 401 if not signed in, 403 if signed in with a role not in `roles`."""
    allowed_roles = frozenset(roles)

    def check_role(current_user: CurrentUser) -> AccessTokenPayload:
        if current_user.role not in allowed_roles:
            raise ForbiddenError("You do not have permission to perform this action")
        return current_user

    return check_role


AdminUser = Annotated[AccessTokenPayload, Depends(require_roles(UserRole.ADMIN))]

EmployeeUser = Annotated[
    AccessTokenPayload,
    Depends(require_roles(UserRole.ADMIN, UserRole.DOCTOR, UserRole.STAFF)),
]

# A signed-in patient. Their own records only: the id comes from the token, never the URL.
PatientUser = Annotated[AccessTokenPayload, Depends(require_roles(UserRole.PATIENT))]

DoctorUser = Annotated[AccessTokenPayload, Depends(require_roles(UserRole.DOCTOR))]

# A doctor's work on a visit or an operation (complete it, decide, follow-up, the team's side).
# The admin may do anything a doctor may, on any visit; a doctor only on their own (the service).
DoctorOrAdminUser = Annotated[
    AccessTokenPayload, Depends(require_roles(UserRole.DOCTOR, UserRole.ADMIN))
]

# Who books a consultation: the patient for themselves, or the front desk for a patient.
# Doctors don't book consultations (they book follow-ups, a separate endpoint).
BookingUser = Annotated[
    AccessTokenPayload,
    Depends(require_roles(UserRole.PATIENT, UserRole.STAFF, UserRole.ADMIN)),
]

# Front-desk work, such as answering contact form messages. Doctors don't do it.
FrontDeskUser = Annotated[
    AccessTokenPayload, Depends(require_roles(UserRole.ADMIN, UserRole.STAFF))
]
