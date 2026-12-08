"""Auth business logic: login, refresh-token rotation, logout, current account.

Knows nothing about HTTP (no cookies, no status codes). Raises AppError subclasses.
"""

import logging
from datetime import UTC, date, datetime, timedelta

from sqlalchemy import exists, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.core.config import settings
from app.core.errors import UnauthorizedError
from app.core.security import (
    DUMMY_HASH,
    create_access_token,
    generate_refresh_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from app.models.auth import AuthAccount, RefreshToken
from app.models.user import Sex, User, UserRole

logger = logging.getLogger(__name__)

INVALID_CREDENTIALS = "Invalid email or password"
INVALID_REFRESH = "Invalid or expired refresh token"

# Fixed personal data for the first admin: only email + password come from .env.
# The admin can't log in as a patient, so these placeholder values are never shown to patients.
FIRST_ADMIN_FULL_NAME = "System Admin"
FIRST_ADMIN_NID = "00000000000000"  # 14 digits (users CHECK constraint), unique
FIRST_ADMIN_SEX = Sex.MALE
FIRST_ADMIN_BIRTH_DATE = date(1990, 1, 1)
FIRST_ADMIN_PHONE = "00000000000"


# ---------- first admin (runs at server start) ----------


def create_first_admin_if_missing(db: Session, email: str, password: str) -> None:
    """Create the admin from .env, only if the DB has no admin at all. Safe to call every start."""
    admin_exists = db.scalar(select(exists().where(User.role == UserRole.ADMIN)))
    if admin_exists:
        return

    admin = User(
        role=UserRole.ADMIN,
        full_name=FIRST_ADMIN_FULL_NAME,
        nid=FIRST_ADMIN_NID,
        sex=FIRST_ADMIN_SEX,
        birth_date=FIRST_ADMIN_BIRTH_DATE,
        phone=FIRST_ADMIN_PHONE,
    )
    # Stored lower-case because login lower-cases what the user types.
    admin.auth_account = AuthAccount(
        email=email.strip().lower(), password_hash=hash_password(password)
    )
    db.add(admin)  # cascade also adds the auth_accounts row
    try:
        db.commit()  # ONE transaction: users + auth_accounts, both or none
    except IntegrityError:
        # The email or the nid is already used by another user. Don't crash the server.
        db.rollback()
        logger.error("First admin not created: ADMIN_EMAIL or the admin nid is already used")
        return
    # warning level so it shows in the console (app info logs are hidden by default)
    logger.warning("First admin created: user_id=%s email=%s", admin.id, admin.auth_account.email)


# ---------- login ----------


def authenticate(db: Session, email: str, password: str) -> AuthAccount:
    """Return the account if email + password are right and it is active. Else 401.

    `email` must already be normalized (stripped, lower-case) by the LoginRequest schema.
    """
    account = db.scalar(
        select(AuthAccount).options(joinedload(AuthAccount.user)).where(AuthAccount.email == email)
    )
    if account is None:
        verify_password(password, DUMMY_HASH)  # same cost as a real check (no timing leak)
        raise UnauthorizedError(INVALID_CREDENTIALS)

    is_valid, new_hash = verify_password(password, account.password_hash)
    # is_active is checked AFTER the verify, with the same message: nothing is revealed.
    if not is_valid or not account.is_active:
        raise UnauthorizedError(INVALID_CREDENTIALS)

    if new_hash is not None:
        account.password_hash = new_hash  # saved by the commit in issue_tokens
    return account


def issue_tokens(db: Session, account: AuthAccount) -> tuple[str, str]:
    """Create an access JWT and store a new refresh token. Returns (access, refresh).

    Commits once, so every pending change (rehash, old token revoked) is saved together.
    """
    access_token = create_access_token(account.user_id, account.user.role)
    refresh_token = generate_refresh_token()
    db.add(
        RefreshToken(
            user_id=account.user_id,
            token_hash=hash_refresh_token(refresh_token),
            expires_at=datetime.now(UTC) + timedelta(days=settings.refresh_token_expire_days),
        )
    )
    db.commit()
    return access_token, refresh_token


# ---------- refresh (rotation + reuse detection) ----------


def rotate_refresh_token(db: Session, raw_token: str) -> tuple[str, str]:
    """Swap a valid refresh token for a new (access, refresh) pair. Each token works once."""
    token = db.scalar(
        select(RefreshToken)
        .where(RefreshToken.token_hash == hash_refresh_token(raw_token))
        .with_for_update()  # two refreshes with the same token can't both pass
    )
    if token is None:
        raise UnauthorizedError(INVALID_REFRESH)

    now = datetime.now(UTC)
    if token.revoked_at is not None:
        # A used token came back, so a copy exists somewhere. Log the user out everywhere.
        _revoke_all_refresh_tokens(db, token.user_id, now)
        db.commit()  # commit BEFORE raising, otherwise the session close rolls it back
        logger.warning("Refresh token reuse detected user_id=%s", token.user_id)
        raise UnauthorizedError(INVALID_REFRESH)

    if token.expires_at <= now:
        raise UnauthorizedError(INVALID_REFRESH)

    account = token.account
    if not account.is_active:
        raise UnauthorizedError(INVALID_REFRESH)

    token.revoked_at = now
    return issue_tokens(db, account)  # one commit: old revoked + new inserted


def _revoke_all_refresh_tokens(db: Session, user_id: int, now: datetime) -> None:
    db.execute(
        update(RefreshToken)
        .where(RefreshToken.user_id == user_id, RefreshToken.revoked_at.is_(None))
        .values(revoked_at=now)
    )


# ---------- logout / me ----------


def revoke_refresh_token(db: Session, raw_token: str) -> None:
    """Logout: revoke this refresh token if it exists and is still active. Never raises."""
    db.execute(
        update(RefreshToken)
        .where(
            RefreshToken.token_hash == hash_refresh_token(raw_token),
            RefreshToken.revoked_at.is_(None),
        )
        .values(revoked_at=datetime.now(UTC))
    )
    db.commit()


def get_active_account(db: Session, user_id: int) -> AuthAccount:
    """Load the signed-in account with its user row. 401 if deleted or deactivated."""
    account = db.scalar(
        select(AuthAccount)
        .options(joinedload(AuthAccount.user))
        .where(AuthAccount.user_id == user_id)
    )
    if account is None or not account.is_active:
        raise UnauthorizedError("Account not found or inactive")
    return account
