"""Auth business logic: login, refresh-token rotation, logout, current account.

Knows nothing about HTTP (no cookies, no status codes). Raises AppError subclasses.
"""

import logging
from datetime import UTC, datetime, timedelta

from sqlalchemy import select, update
from sqlalchemy.orm import Session, joinedload

from app.core.config import settings
from app.core.errors import UnauthorizedError
from app.core.security import (
    DUMMY_HASH,
    create_access_token,
    generate_refresh_token,
    hash_refresh_token,
    verify_password,
)
from app.models.auth import AuthAccount, RefreshToken

logger = logging.getLogger(__name__)

INVALID_CREDENTIALS = "Invalid email or password"
INVALID_REFRESH = "Invalid or expired refresh token"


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
