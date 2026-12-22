"""Phone verification codes: send a code to a phone, then check the code the person typed.

MOCK for now: no SMS is sent, nothing is stored, and the code from .env
(PHONE_VERIFICATION_MOCK_CODE, "000000") is always accepted for every phone.
A real SMS service replaces ONLY this file; the services and endpoints stay the same.
"""

import logging
import secrets

from app.core.config import settings

logger = logging.getLogger(__name__)


def send_code(phone: str) -> None:
    """Send a one-time code to this phone. Mock: only writes a log line."""
    # Only the last 2 digits in the log: a phone number is personal data.
    logger.warning("MOCK phone code: no SMS sent to the phone ending in %s", phone[-2:])


def is_valid_code(phone: str, code: str) -> bool:
    """True if `code` is the code sent to `phone`. Mock: the same code for every phone."""
    del phone  # a real service checks the code that was sent to this phone
    # compare_digest: takes the same time for a right and a wrong code (no timing hints).
    return secrets.compare_digest(code, settings.phone_verification_mock_code)
