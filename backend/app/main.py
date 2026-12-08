"""Entry point of the API. Creates the app and plugs in every router.

This file only wires things together. Endpoints live in app/api/routes/.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, health
from app.core.config import settings
from app.core.errors import register_exception_handlers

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

app.include_router(health.router)
app.include_router(auth.router)
