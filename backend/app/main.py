"""Entry point of the API. Creates the app and plugs in every module's router.

This file only wires things together. Endpoints live in app/modules/<module>/router.py.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

app = FastAPI(title=settings.app_name)

# Let the frontend (a different address/port) call this API from the browser.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Module routers are registered here, one line per module, e.g.:
# app.include_router(patients_router, prefix="/api")


@app.get("/api/health", tags=["System"])
def health_check() -> dict[str, str]:
    """Answers "ok" when the API is running. Used to check the server is up."""
    return {"status": "ok"}
