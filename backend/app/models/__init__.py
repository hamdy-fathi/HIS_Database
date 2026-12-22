# Import every model here so that:
# 1. Alembic sees all tables (migrations/env.py imports app.models).
# 2. SQLAlchemy can resolve the class names used in relationship() strings.
from app.models.activity_log import ActivityLog
from app.models.appointment import Appointment, AppointmentStatus, AppointmentType
from app.models.auth import AuthAccount, RefreshToken
from app.models.contact_inquiry import ContactInquiry, InquiryStatus
from app.models.dialysis import (
    DayOfWeek,
    DialysisMachine,
    DialysisSchedule,
    DialysisScheduleDay,
    DialysisSession,
    MachineStatus,
    SessionStatus,
)
from app.models.doctor import Doctor
from app.models.doctor_availability import DoctorAvailability
from app.models.doctor_decision import DecisionType, DoctorDecision
from app.models.operation import Operation, OperationDoctor, OperationStatus
from app.models.patient import BloodType, Patient
from app.models.patient_file import FileKind, PatientFile
from app.models.staff import Staff
from app.models.user import Sex, User, UserRole

__all__ = [
    "ActivityLog",
    "Appointment",
    "AppointmentStatus",
    "AppointmentType",
    "AuthAccount",
    "BloodType",
    "ContactInquiry",
    "DayOfWeek",
    "DecisionType",
    "DialysisMachine",
    "DialysisSchedule",
    "DialysisScheduleDay",
    "DialysisSession",
    "Doctor",
    "DoctorAvailability",
    "DoctorDecision",
    "FileKind",
    "InquiryStatus",
    "MachineStatus",
    "Operation",
    "OperationDoctor",
    "OperationStatus",
    "Patient",
    "PatientFile",
    "RefreshToken",
    "SessionStatus",
    "Sex",
    "Staff",
    "User",
    "UserRole",
]
