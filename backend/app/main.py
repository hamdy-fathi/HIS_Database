"""Entry point of the API. Creates the app and plugs in every module's router.

This file only wires things together. Endpoints live in app/modules/<module>/router.py.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from HIS.HIS_Database.backend.app.core.errors import register_exception_handlers
from app.core.config import settings

app = FastAPI(title=settings.app_name)

# Let the frontend (a different address/port) call this API from the browser.
app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,  # the browser may send our auth cookies
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
        allow_headers=["Content-Type"],
    )

register_exception_handlers(app)


