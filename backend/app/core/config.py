from pathlib import Path
from zoneinfo import ZoneInfo

from pydantic import Field, FilePath, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

# The hospital's clock. Doctor hours (TIME columns) are in this time zone.
# ZoneInfo knows Egypt's summer time; on Windows it needs the `tzdata` package.
HOSPITAL_TIMEZONE = ZoneInfo("Africa/Cairo")

# Length of one consultation / follow-up (D13): ends_at = scheduled_at + this. Unit: minutes.
# Also the step between free slots: a doctor's hours are cut into slots of this length.
VISIT_LENGTH_MINUTES = 30

# How far ahead a visit can be booked, and free times asked for. Unit: days.
# Also stops dates like 9999-12-31 from overflowing the date maths (a 500).
MAX_BOOKING_DAYS_AHEAD = 365

# T4: machines are out of scope for now. Every dialysis session uses this ONE machine row,
# which stands for "a dialysis machine" in general: no free-machine search, no overlap check.
# Created at server start if missing (main.py lifespan -> dialysis_service).
DIALYSIS_MACHINE_ID = 1

# An emergency dialysis session may start at most this far before or after now. Unit: hours.
EMERGENCY_SESSION_MAX_HOURS_AWAY = 24


# Password length limits, shared by the login schema and the first-admin setting,
# so they always match.
# The max stops a huge "password" from making Argon2 hashing a cheap way to overload the server.
PASSWORD_MIN_LENGTH = 8
PASSWORD_MAX_LENGTH = 128


class Settings(BaseSettings):
    # hide_input_in_errors: a bad setting must never print its value (secrets, passwords).
    # extra="ignore": a key in .env that this class doesn't define is skipped, not an error.
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore", hide_input_in_errors=True
    )
    app_name: str = "HIS API"
    db_connection_string: str
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int
    refresh_token_expire_days: int
    cookie_secure: bool = False
    upload_dir: Path = Path("uploads")
    # PUBLIC files (logo, home page images), served at /static with no sign-in (T8).
    # Never put patient data here: patient files live in upload_dir, behind sign-in.
    static_dir: Path = Path("static")
    # Largest photo or patient file. Unit: bytes. 10 MiB: a scanned report PDF can pass 5 MiB.
    max_upload_bytes: int = 10 * 1024 * 1024
    # The only websites allowed to call this API from a browser (with cookies).
    # Must match the frontend address exactly: Next.js dev server = http://localhost:3000.
    cors_origins: list[str] = ["http://localhost:3000"]
    # First admin: created at server start only if the DB has no admin yet (main.py lifespan).
    # Leave them out of .env to skip it. SecretStr keeps the password out of logs and errors.
    admin_email: str | None = None
    admin_password: SecretStr | None = Field(
        default=None, min_length=PASSWORD_MIN_LENGTH, max_length=PASSWORD_MAX_LENGTH
    )
    # MOCK phone verification: no SMS is sent, and this 6-digit code is always accepted
    # (app/core/phone_verification.py). Anyone who knows it can pass the phone check: demo only.
    phone_verification_mock_code: str = Field(pattern=r"^[0-9]{6}$")
    # Google Calendar sync: the JSON key file of a Google service account
    # (docs/google-calendar-setup.md). Leave it out of .env to turn the sync off:
    # booking works the same, nothing is sent to Google. FilePath: the file must exist.
    google_calendar_key_file: FilePath | None = None


settings = Settings()
