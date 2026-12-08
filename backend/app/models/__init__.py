# Import every model here so that:
# 1. Alembic sees all tables (migrations/env.py imports app.models).
# 2. SQLAlchemy can resolve the class names used in relationship() strings.
from app.models.auth import AuthAccount, RefreshToken
from app.models.doctor import Doctor
from app.models.patient import BloodType, Patient
from app.models.staff import Staff
from app.models.user import Sex, User, UserRole

__all__ = [
    "AuthAccount",
    "BloodType",
    "Doctor",
    "Patient",
    "RefreshToken",
    "Sex",
    "Staff",
    "User",
    "UserRole",
]
