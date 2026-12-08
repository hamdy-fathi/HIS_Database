"""Passwords (Argon2id), access tokens (JWT) and refresh tokens (random + SHA-256).

Pure helpers: no database, no HTTP. Used by the auth service and the auth dependencies.
"""

import hashlib
import secrets
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta

import jwt
from pwdlib import PasswordHash

from app.core.config import settings
from app.core.errors import UnauthorizedError
from app.models.user import UserRole

ACCESS_TOKEN_TYPE = "access"
INVALID_ACCESS_TOKEN = "Invalid access token"

_password_hash = PasswordHash.recommended()  # Argon2id

# Checked when the email doesn't exist, so "unknown email" takes as long as
# "wrong password" (stops finding valid emails by measuring response time).
DUMMY_HASH = _password_hash.hash("dummy-password-used-for-timing-equalization")


# ---------- passwords ----------


def hash_password(password: str) -> str:
    return _password_hash.hash(password)


def verify_password(password: str, password_hash: str) -> tuple[bool, str | None]:
    """Return (is_valid, new_hash). new_hash is set only when the hash settings got stronger."""
    return _password_hash.verify_and_update(password, password_hash)


# ---------- access tokens (JWT) ----------


@dataclass(frozen=True, slots=True)
class AccessTokenPayload:
    """What a valid access token tells us about the caller. No DB query needed."""

    user_id: int
    role: UserRole


def create_access_token(user_id: int, role: UserRole) -> str:
    now = datetime.now(UTC)
    claims = {
        "sub": str(user_id),  # the JWT spec says "sub" is a string
        "role": role.value,
        "type": ACCESS_TOKEN_TYPE,
        "iat": now,  # PyJWT turns datetimes into Unix seconds
        "exp": now + timedelta(minutes=settings.access_token_expire_minutes),
    }
    return jwt.encode(claims, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> AccessTokenPayload:
    try:
        claims = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],  # pinned: never trust the token's own header
            options={"require": ["exp", "iat", "sub"]},
        )
    except jwt.ExpiredSignatureError as exc:  # subclass of InvalidTokenError, so it goes first
        raise UnauthorizedError("Access token expired") from exc
    except jwt.InvalidTokenError as exc:  # bad signature, malformed, missing claim, ...
        raise UnauthorizedError(INVALID_ACCESS_TOKEN) from exc

    if claims.get("type") != ACCESS_TOKEN_TYPE:
        raise UnauthorizedError(INVALID_ACCESS_TOKEN)
    try:
        return AccessTokenPayload(user_id=int(claims["sub"]), role=UserRole(claims["role"]))
    except (KeyError, ValueError) as exc:
        raise UnauthorizedError(INVALID_ACCESS_TOKEN) from exc


# ---------- refresh tokens (opaque random string, stored hashed) ----------


def generate_refresh_token() -> str:
    return secrets.token_urlsafe(32)  # 32 random bytes -> ~43 URL-safe characters


def hash_refresh_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()  # 64 hex characters
