"""Request shapes for patient logins: sign-up of a new patient, claim by a patient already on file.

Both use a phone code in two steps: 1) ask for the code, 2) send it with the rest of the data.
The answer of step 2 is the signed-in user (UserRead, in schemas/auth.py).
"""

from pydantic import BaseModel, ConfigDict

from app.schemas.auth import Password, VerificationCode
from app.schemas.employee import NewEmail
from app.schemas.patient import PatientCreate
from app.schemas.user import NationalId, Phone

# ---------- sign-up (a new patient) ----------


class SignUpCodeRequest(BaseModel):
    """Step 1: send a code to the phone the new patient typed."""

    model_config = ConfigDict(extra="forbid")

    phone: Phone


class PatientSignUp(PatientCreate):
    """Step 2: the same form as POST /patients, plus the login and the code from step 1."""

    email: NewEmail
    password: Password
    code: VerificationCode


# ---------- claim (a patient already on file gets a login) ----------


class ClaimCodeRequest(BaseModel):
    """Step 1: send a code to the phone the hospital has on file for this national ID."""

    model_config = ConfigDict(extra="forbid")

    nid: NationalId


class PatientLoginCreate(BaseModel):
    """Reception (staff / admin) gives a patient on file a login. No phone code: the patient is
    at the desk, and the desk has checked their ID."""

    model_config = ConfigDict(extra="forbid")

    email: NewEmail
    password: Password


class PatientLoginRead(BaseModel):
    email: str | None  # the email the patient signs in with. None = no login yet


class ClaimLogin(BaseModel):
    """Step 2: the code proves the person owns the phone on file; then the login is created."""

    model_config = ConfigDict(extra="forbid")

    nid: NationalId
    code: VerificationCode
    email: NewEmail
    password: Password
