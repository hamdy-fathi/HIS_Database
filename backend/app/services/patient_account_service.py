"""Patient logins: a new patient signs up, a patient already on file claims a login, or the
reception desk gives a patient on file a login.

Sign-up and claim prove the phone with a code (app/core/phone_verification.py, MOCK for now).
Knows nothing about HTTP. Signing in afterwards (tokens, cookies) is done by the route.
"""

from sqlalchemy import exists, select
from sqlalchemy.orm import Session

from app.core import phone_verification
from app.core.errors import ConflictError, NotFoundError, UnauthorizedError
from app.core.security import hash_password
from app.database.session import commit_or_raise_conflict
from app.models.auth import AuthAccount
from app.models.user import User, UserRole
from app.schemas.patient_account import ClaimLogin, PatientLoginCreate, PatientSignUp
from app.services import patient_service
from app.services.auth_service import INVALID_NID_OR_CODE

INVALID_CODE = "Invalid verification code"
# Sign-up only: guide a person already on file to the claim instead. Says "person", not
# "patient": uq_users_nid also covers employees, who must ask the desk (their claim fails).
NID_ALREADY_REGISTERED = (
    "This national ID is already registered at the hospital. "
    "If you are a patient, claim your login with your national ID; else ask the reception desk."
)
NID_UNIQUE_CONSTRAINT = "uq_users_nid"
ALREADY_HAS_LOGIN = "This patient already has a login"


# ---------- sign-up (a new patient) ----------


def request_sign_up_code(phone: str) -> None:
    phone_verification.send_code(phone)


def sign_up(db: Session, data: PatientSignUp) -> AuthAccount:
    """Create users + patients + auth_accounts in ONE transaction. Wrong code -> 401."""
    if not phone_verification.is_valid_code(data.phone, data.code):
        raise UnauthorizedError(INVALID_CODE)

    user = patient_service.build_patient(data, registered_by_id=None)  # nobody registered them
    user.auth_account = _new_account(data.email, data.password)
    db.add(user)  # cascade also adds the patients and auth_accounts rows
    # Duplicate national ID -> 409 that points to the claim. Duplicate email -> the usual 409.
    commit_or_raise_conflict(db, messages={NID_UNIQUE_CONSTRAINT: NID_ALREADY_REGISTERED})
    return user.auth_account


# ---------- claim (a patient already on file) ----------


def request_claim_code(db: Session, nid: str) -> None:
    """Send a code to the phone on file. Does nothing if there is no such patient without login.

    Never raises: the route gives the same answer either way (decided: hide who is on file).
    """
    patient = _find_patient_without_login(db, nid, lock=False)  # only reads: no lock
    if patient is not None:
        phone_verification.send_code(patient.phone)


def claim_login(db: Session, data: ClaimLogin) -> AuthAccount:
    """Add a login to a patient already on file. Unknown ID, has a login, or wrong code -> 401."""
    patient = _find_patient_without_login(db, data.nid, lock=True)
    if patient is None or not phone_verification.is_valid_code(patient.phone, data.code):
        raise UnauthorizedError(INVALID_NID_OR_CODE)

    patient.auth_account = _new_account(data.email, data.password)
    commit_or_raise_conflict(db)  # email already used -> 409
    return patient.auth_account


# ---------- the reception desk ----------


def get_login_email(db: Session, patient_id: int) -> str | None:
    """The email the patient signs in with, or None if they have no login. 404: no such patient."""
    patient = patient_service.get_patient(db, patient_id)
    return db.scalar(select(AuthAccount.email).where(AuthAccount.user_id == patient.id))


def create_login_for_patient(db: Session, patient_id: int, data: PatientLoginCreate) -> AuthAccount:
    """Give a patient on file a login. 409 if they already have one or the email is taken."""
    # Lock first, check second (as in _find_patient_without_login): two desks at once ->
    # the second waits, then sees the first one's login and gets 409, not a duplicate-key 500.
    patient = db.scalar(
        select(User).where(User.id == patient_id, User.role == UserRole.PATIENT).with_for_update()
    )
    if patient is None:
        raise NotFoundError(patient_service.PATIENT_NOT_FOUND)
    if db.scalar(select(exists().where(AuthAccount.user_id == patient.id))):
        raise ConflictError(ALREADY_HAS_LOGIN)
    patient.auth_account = _new_account(data.email, data.password)
    commit_or_raise_conflict(db)  # email already used -> 409
    return patient.auth_account


# ---------- helpers ----------


def _new_account(email: str, password: str) -> AuthAccount:
    # email is already stripped + lower-cased by the schema.
    return AuthAccount(email=email, password_hash=hash_password(password))


def _find_patient_without_login(db: Session, nid: str, lock: bool) -> User | None:
    """The patient with this national ID, if they have no login yet. Else None.

    lock=True (before adding a login): lock first, check second, as two statements
    (same rule as the booking locks). Two claims for one patient at the same time ->
    the second waits, then sees the first one's login and gets None, not a duplicate-key 500.
    """
    statement = select(User).where(User.nid == nid, User.role == UserRole.PATIENT)
    if lock:
        statement = statement.with_for_update()
    patient = db.scalar(statement)
    if patient is None:
        return None
    has_login = db.scalar(select(exists().where(AuthAccount.user_id == patient.id)))
    return None if has_login else patient
