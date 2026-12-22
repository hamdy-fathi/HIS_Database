"""Request shapes for patient logins: sign-up of a new patient, claim by a patient already on file.

Both use a phone code in two steps: 1) ask for the code, 2) send it with the rest of the data.
The answer of step 2 is the signed-in user (UserRead, in schemas/auth.py).
"""

from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints

from app.schemas.employee import NewEmail, Password
from app.schemas.patient import PatientCreate
from app.schemas.user import NationalId, Phone

# The 6-digit code sent to the phone, e.g. "000000" while the SMS is mocked.
VerificationCode = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[0-9]{6}$")]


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


class ClaimLogin(BaseModel):
    """Step 2: the code proves the person owns the phone on file; then the login is created."""

    model_config = ConfigDict(extra="forbid")

    nid: NationalId
    code: VerificationCode
    email: NewEmail
    password: Password
