"""Entry point of the API. Creates the app and plugs in every router.

This file only wires things together. Endpoints live in app/api/routes/.
"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import (
    admin,
    appointments,
    auth,
    contact_inquiries,
    dialysis,
    doctors,
    health,
    operations,
    patients,
    patients_history,
    patients_me,
)
from app.core import google_calendar
from app.core.config import settings
from app.core.errors import register_exception_handlers
from app.database.session import SessionLocal
from app.services import auth_service, dialysis_service


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    """Runs once when the server starts (before `yield`) and once when it stops (after)."""
    if settings.admin_email and settings.admin_password:
        with SessionLocal() as db:
            auth_service.create_first_admin_if_missing(
                db, settings.admin_email, settings.admin_password.get_secret_value()
            )
    with SessionLocal() as db:
        dialysis_service.create_default_machine_if_missing(db)  # T4: the one machine row
    google_calendar.check_key_file()
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

# Let the frontend (a different address/port) call this API from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,  # the browser may send our auth cookies
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)

register_exception_handlers(app)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(doctors.router)
app.include_router(admin.router)  # after doctors: "/doctors/me/..." is not "/{doctor_id}/..."
app.include_router(patients_me.router)  # before patients: "/patients/me" is not "/{patient_id}"
app.include_router(patients.router)
app.include_router(patients_history.router)  # after patients_me: "/patients/me/..." first
app.include_router(appointments.router)
app.include_router(dialysis.schedules_router)
app.include_router(dialysis.sessions_router)
app.include_router(operations.router)
app.include_router(contact_inquiries.router)

# Public files for the visitor home page (T8). No sign-in: never put patient data here.
# Git keeps no empty folders, so a fresh clone has no static/: create it, or the app won't start.
settings.static_dir.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=settings.static_dir), name="static")
