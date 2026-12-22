from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.core.errors import ConflictError

engine = create_engine(settings.db_connection_string, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

# Unique constraint name (from the naming convention in database/base.py) -> 409 message.
CONFLICT_MESSAGES = {
    "uq_users_nid": "A person with this national ID already exists",
    "uq_auth_accounts_email": "This email is already used by another account",
}


def get_db() -> Iterator[Session]:
    """FastAPI dependency: one Session per request, always closed."""
    with SessionLocal() as session:
        yield session


def commit_or_raise_conflict(db: Session, messages: dict[str, str] | None = None) -> None:
    """Commit. If a UNIQUE value is already taken (national ID, email), raise 409 instead of 500.

    `messages` replaces the default 409 message of some constraints, for this call only.
    """
    try:
        db.commit()
    except IntegrityError as exc:
        # No "SELECT first": two requests at the same time could both pass it.
        # The UNIQUE constraint is the real check; we only translate its error.
        db.rollback()
        message = {**CONFLICT_MESSAGES, **(messages or {})}.get(_constraint_name(exc))
        if message is None:
            raise  # not a duplicate -> real bug -> 500
        raise ConflictError(message) from exc


def _constraint_name(exc: IntegrityError) -> str | None:
    """Name of the constraint that failed, as reported by PostgreSQL (psycopg)."""
    diag = getattr(exc.orig, "diag", None)
    return getattr(diag, "constraint_name", None)
