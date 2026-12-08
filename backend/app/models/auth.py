from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import CHAR, Boolean, DateTime, ForeignKey, Identity, String, func, true
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

if TYPE_CHECKING:
    from app.models.user import User


class AuthAccount(Base):
    """Login credentials. Only users who can sign in have a row."""

    __tablename__ = "auth_accounts"

    # Shared key: same value as users.id (1 user <-> 0..1 account). No Identity().
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    email: Mapped[str] = mapped_column(String(254), unique=True)  # stored lower-case
    password_hash: Mapped[str] = mapped_column(String(255))  # Argon2id (pwdlib)
    is_active: Mapped[bool] = mapped_column(Boolean, server_default=true())
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    user: Mapped[User] = relationship(back_populates="auth_account")
    refresh_tokens: Mapped[list[RefreshToken]] = relationship(
        back_populates="account", cascade="all, delete-orphan", passive_deletes=True
    )


class RefreshToken(Base):
    """One row per issued refresh token. Rotated on every refresh."""

    __tablename__ = "refresh_tokens"

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    # Points at auth_accounts (not users): only someone with a login can hold a token.
    user_id: Mapped[int] = mapped_column(
        ForeignKey("auth_accounts.user_id", ondelete="CASCADE"), index=True
    )
    token_hash: Mapped[str] = mapped_column(CHAR(64), unique=True)  # SHA-256 hex
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    account: Mapped[AuthAccount] = relationship(back_populates="refresh_tokens")
