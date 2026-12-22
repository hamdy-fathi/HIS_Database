"""HTTP endpoints for /auth. Only reads the request, calls the service and sets cookies."""

from typing import Annotated, Any

from fastapi import APIRouter, Cookie, Response, status
from sqlalchemy.orm import Session

from app.api.deps import CurrentUser, DbSession
from app.core.config import settings
from app.core.errors import UnauthorizedError
from app.models.auth import AuthAccount
from app.schemas.auth import LoginRequest, PasswordReset, PasswordResetCodeRequest, UserRead
from app.schemas.patient_account import (
    ClaimCodeRequest,
    ClaimLogin,
    PatientSignUp,
    SignUpCodeRequest,
)
from app.services import auth_service, patient_account_service

router = APIRouter(prefix="/auth", tags=["auth"])

ACCESS_COOKIE = "access_token"
REFRESH_COOKIE = "refresh_token"
ACCESS_COOKIE_PATH = "/"
REFRESH_COOKIE_PATH = "/auth"  # the refresh token is only sent to /auth/*
SECONDS_PER_MINUTE = 60
SECONDS_PER_DAY = 86_400


def _cookie_flags() -> dict[str, Any]:
    """Flags shared by every auth cookie, for both setting and deleting."""
    return {"httponly": True, "secure": settings.cookie_secure, "samesite": "lax"}


def _set_auth_cookies(response: Response, access_token: str, refresh_token: str) -> None:
    response.set_cookie(
        ACCESS_COOKIE,
        access_token,
        max_age=settings.access_token_expire_minutes * SECONDS_PER_MINUTE,
        path=ACCESS_COOKIE_PATH,
        **_cookie_flags(),
    )
    response.set_cookie(
        REFRESH_COOKIE,
        refresh_token,
        max_age=settings.refresh_token_expire_days * SECONDS_PER_DAY,
        path=REFRESH_COOKIE_PATH,
        **_cookie_flags(),
    )


def _clear_auth_cookies(response: Response) -> None:
    # A cookie is identified by (name, domain, path): delete with the SAME path used to set it.
    response.delete_cookie(ACCESS_COOKIE, path=ACCESS_COOKIE_PATH, **_cookie_flags())
    response.delete_cookie(REFRESH_COOKIE, path=REFRESH_COOKIE_PATH, **_cookie_flags())


def _sign_in(db: Session, response: Response, account: AuthAccount) -> UserRead:
    """Issue the tokens, put them in the cookies, return the signed-in user."""
    access_token, refresh_token = auth_service.issue_tokens(db, account)
    _set_auth_cookies(response, access_token, refresh_token)
    return UserRead.from_account(account)


@router.post("/login")
def login(body: LoginRequest, response: Response, db: DbSession) -> UserRead:
    account = auth_service.authenticate(db, body.email, body.password)
    return _sign_in(db, response, account)


# ---------- patient sign-up: a new patient (public, 2 steps with a phone code) ----------


@router.post("/register/request", status_code=status.HTTP_204_NO_CONTENT)
def request_sign_up_code(body: SignUpCodeRequest) -> None:
    patient_account_service.request_sign_up_code(body.phone)


@router.post("/register/verify", status_code=status.HTTP_201_CREATED)
def sign_up(body: PatientSignUp, response: Response, db: DbSession) -> UserRead:
    """Creates the patient + their login, then signs them in (same cookies as /login)."""
    account = patient_account_service.sign_up(db, body)
    return _sign_in(db, response, account)


# ---------- patient claim: a patient already on file gets a login (public, 2 steps) ----------


@router.post("/claim/request", status_code=status.HTTP_204_NO_CONTENT)
def request_claim_code(body: ClaimCodeRequest, db: DbSession) -> None:
    """Always 204, whether or not the national ID is on file (hides who is a patient)."""
    patient_account_service.request_claim_code(db, body.nid)


@router.post("/claim/verify", status_code=status.HTTP_201_CREATED)
def claim_login(body: ClaimLogin, response: Response, db: DbSession) -> UserRead:
    """Adds a login to the patient on file, then signs them in (same cookies as /login)."""
    account = patient_account_service.claim_login(db, body)
    return _sign_in(db, response, account)


# ---------- forgotten password: any role with a login (public, 2 steps with a phone code) ---


@router.post("/password-reset/request", status_code=status.HTTP_204_NO_CONTENT)
def request_password_reset_code(body: PasswordResetCodeRequest, db: DbSession) -> None:
    """Always 204, whether or not the national ID has a login (hides who has an account)."""
    auth_service.request_password_reset_code(db, body.nid)


@router.post("/password-reset/verify", status_code=status.HTTP_204_NO_CONTENT)
def reset_password(body: PasswordReset, response: Response, db: DbSession) -> None:
    """Saves the new password and signs out everywhere. The person then logs in at /auth/login."""
    auth_service.reset_password(db, body.nid, body.code, body.new_password)
    _clear_auth_cookies(response)  # this device too: its refresh token was just revoked


@router.post("/refresh", status_code=status.HTTP_204_NO_CONTENT)
def refresh(
    response: Response,
    db: DbSession,
    refresh_token: Annotated[str | None, Cookie()] = None,
) -> None:
    if refresh_token is None:
        raise UnauthorizedError("Not authenticated")
    access_token, new_refresh_token = auth_service.rotate_refresh_token(db, refresh_token)
    _set_auth_cookies(response, access_token, new_refresh_token)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    response: Response,
    db: DbSession,
    refresh_token: Annotated[str | None, Cookie()] = None,
) -> None:
    # No CurrentUser on purpose: logout must work even after the access token expired.
    if refresh_token is not None:
        auth_service.revoke_refresh_token(db, refresh_token)
    _clear_auth_cookies(response)


@router.get("/me")
def me(current_user: CurrentUser, db: DbSession) -> UserRead:
    return UserRead.from_account(auth_service.get_active_account(db, current_user.user_id))
