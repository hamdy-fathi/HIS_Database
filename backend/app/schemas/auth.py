"""Request / response shapes for /auth."""

from typing import Annotated, Self

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.core.config import PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH
from app.models.auth import AuthAccount
from app.models.user import UserRole
from app.schemas.user import NationalId

# Normalized here once: "  ADMIN@Renal.test " -> "admin@renal.test" (emails are stored lower-case).
Email = Annotated[
    str, StringConstraints(strip_whitespace=True, to_lower=True, min_length=3, max_length=254)
]
# A NEW password (sign-up, new employee, reset). Login only checks max length (see LoginRequest).
Password = Annotated[str, Field(min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH)]
# The 6-digit code sent to a phone, e.g. "000000" while the SMS is mocked.
VerificationCode = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[0-9]{6}$")]


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")  # unknown fields -> 422

    email: Email
    # min 1 (not PASSWORD_MIN_LENGTH): a wrong password must get 401, not a 422 hint about rules.
    password: Annotated[str, Field(min_length=1, max_length=PASSWORD_MAX_LENGTH)]


class PasswordResetCodeRequest(BaseModel):
    """Forgotten password, step 1: send a code to the phone on file for this national ID."""

    model_config = ConfigDict(extra="forbid")

    nid: NationalId


class PasswordReset(BaseModel):
    """Forgotten password, step 2: the code proves the person owns the phone on file."""

    model_config = ConfigDict(extra="forbid")

    nid: NationalId
    code: VerificationCode
    new_password: Password


class UserRead(BaseModel):
    """The signed-in user. Never contains password_hash or tokens."""

    id: int
    role: UserRole
    full_name: str
    email: str

    @classmethod
    def from_account(cls, account: AuthAccount) -> Self:
        # email lives on auth_accounts; role and full_name live on users.
        return cls(
            id=account.user_id,
            role=account.user.role,
            full_name=account.user.full_name,
            email=account.email,
        )
