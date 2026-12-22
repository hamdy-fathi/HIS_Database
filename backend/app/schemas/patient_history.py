"""Response shapes for a patient's history lists (one per table). Field names = column names.

Units: weights in kg, blood pressure (bp) in mmHg, fluid in mL, price in EGP,
durations in minutes. Times are ISO 8601 with a timezone.
"""

from datetime import date, datetime
from decimal import Decimal
from typing import Self

from pydantic import BaseModel

from app.models.appointment import Appointment, AppointmentStatus, AppointmentType
from app.models.dialysis import DialysisSession, SessionStatus
from app.models.doctor import Doctor
from app.models.doctor_decision import DecisionType, DoctorDecision
from app.models.operation import Operation, OperationDoctor, OperationStatus
from app.models.patient_file import FileKind, PatientFile
from app.schemas.user import photo_url_for


def _doctor_name(doctor: Doctor) -> str:
    return doctor.user.full_name  # the name lives on users, not on doctors


class AppointmentRead(BaseModel):
    id: int
    type: AppointmentType
    status: AppointmentStatus
    doctor_id: int
    doctor_name: str
    patient_id: int | None  # None = the patient's record was deleted; the visit stays
    patient_name: str | None
    # GET /patients/{id}/photo (staff), so a visit list can show the face. None = no photo.
    patient_photo_url: str | None
    scheduled_at: datetime
    ends_at: datetime
    follow_up_of_id: int | None  # the earlier visit, when this one is a follow-up
    outcome: str | None  # filled only when status = completed
    notes: str | None
    price_paid: Decimal | None  # EGP, empty until paid
    booked_at: datetime

    @classmethod
    def from_appointment(cls, appointment: Appointment) -> Self:
        return cls(
            id=appointment.id,
            type=appointment.type,
            status=appointment.status,
            doctor_id=appointment.doctor_id,
            doctor_name=_doctor_name(appointment.doctor),
            patient_id=appointment.patient_id,
            patient_name=appointment.patient.user.full_name if appointment.patient else None,
            patient_photo_url=(
                photo_url_for(appointment.patient.user, f"/patients/{appointment.patient_id}/photo")
                if appointment.patient
                else None
            ),
            scheduled_at=appointment.scheduled_at,
            ends_at=appointment.ends_at,
            follow_up_of_id=appointment.follow_up_of_id,
            outcome=appointment.outcome,
            notes=appointment.notes,
            price_paid=appointment.price_paid,
            booked_at=appointment.booked_at,
        )


class DoctorDecisionRead(BaseModel):
    """Dialysis: sessions_per_week + duration_minutes + end_date. Operation: operation_name."""

    id: int
    appointment_id: int  # the visit where the doctor decided
    doctor_id: int
    doctor_name: str
    decision_type: DecisionType
    sessions_per_week: int | None  # sessions / week
    duration_minutes: int | None  # minutes, length of one session
    end_date: date | None  # last day of dialysis
    operation_name: str | None
    notes: str | None
    created_at: datetime

    @classmethod
    def from_decision(cls, decision: DoctorDecision) -> Self:
        visit = decision.appointment  # the doctor is read through the visit (not copied)
        return cls(
            id=decision.id,
            appointment_id=decision.appointment_id,
            doctor_id=visit.doctor_id,
            doctor_name=_doctor_name(visit.doctor),
            decision_type=decision.decision_type,
            sessions_per_week=decision.sessions_per_week,
            duration_minutes=decision.duration_minutes,
            end_date=decision.end_date,
            operation_name=decision.operation_name,
            notes=decision.notes,
            created_at=decision.created_at,
        )


class DialysisSessionRead(BaseModel):
    id: int
    schedule_id: int | None  # empty for an emergency session (no schedule)
    patient_id: int | None  # None = the patient's record was deleted; the session stays
    patient_name: str | None
    session_date: date
    status: SessionStatus
    doctor_id: int  # the supervising doctor
    doctor_name: str
    machine_id: int | None
    started_at: datetime | None
    ended_at: datetime | None
    pre_weight_kg: Decimal | None  # kg, before the session
    post_weight_kg: Decimal | None  # kg, after the session
    pre_bp_systolic: int | None  # mmHg
    pre_bp_diastolic: int | None  # mmHg
    post_bp_systolic: int | None  # mmHg
    post_bp_diastolic: int | None  # mmHg
    fluid_removed_ml: int | None  # mL
    notes: str | None

    @classmethod
    def from_session(cls, session: DialysisSession) -> Self:
        return cls(
            id=session.id,
            schedule_id=session.schedule_id,
            patient_id=session.patient_id,
            patient_name=session.patient.user.full_name if session.patient else None,
            session_date=session.session_date,
            status=session.status,
            doctor_id=session.doctor_id,
            doctor_name=_doctor_name(session.doctor),
            machine_id=session.machine_id,
            started_at=session.started_at,
            ended_at=session.ended_at,
            pre_weight_kg=session.pre_weight_kg,
            post_weight_kg=session.post_weight_kg,
            pre_bp_systolic=session.pre_bp_systolic,
            pre_bp_diastolic=session.pre_bp_diastolic,
            post_bp_systolic=session.post_bp_systolic,
            post_bp_diastolic=session.post_bp_diastolic,
            fluid_removed_ml=session.fluid_removed_ml,
            notes=session.notes,
        )


class OperationDoctorRead(BaseModel):
    """One doctor of the operation's team."""

    doctor_id: int
    doctor_name: str
    team_role: str

    @classmethod
    def from_operation_doctor(cls, member: OperationDoctor) -> Self:
        return cls(
            doctor_id=member.doctor_id,
            doctor_name=_doctor_name(member.doctor),
            team_role=member.team_role,
        )


class OperationRead(BaseModel):
    id: int
    decision_id: int
    patient_id: int | None  # None = the patient's record was deleted; the operation stays
    patient_name: str | None
    operation_name: str
    scheduled_at: datetime
    status: OperationStatus  # completed = done, cancelled = not done
    outcome: str | None
    notes: str | None
    team: list[OperationDoctorRead]

    @classmethod
    def from_operation(cls, operation: Operation) -> Self:
        return cls(
            id=operation.id,
            decision_id=operation.decision_id,
            patient_id=operation.patient_id,
            patient_name=operation.patient.user.full_name if operation.patient else None,
            operation_name=operation.operation_name,
            scheduled_at=operation.scheduled_at,
            status=operation.status,
            outcome=operation.outcome,
            notes=operation.notes,
            team=[OperationDoctorRead.from_operation_doctor(member) for member in operation.team],
        )


class PatientFileRead(BaseModel):
    """The file's details. Never file_path: where it is on the server is internal."""

    id: int
    file_kind: FileKind
    original_filename: str
    mime_type: str
    uploaded_at: datetime
    uploaded_by_id: int | None  # None = that employee's account was deleted
    uploaded_by_name: str | None

    @classmethod
    def from_file(cls, patient_file: PatientFile) -> Self:
        uploader = patient_file.uploaded_by
        return cls(
            id=patient_file.id,
            file_kind=patient_file.file_kind,
            original_filename=patient_file.original_filename,
            mime_type=patient_file.mime_type,
            uploaded_at=patient_file.uploaded_at,
            uploaded_by_id=patient_file.uploaded_by_id,
            uploaded_by_name=uploader.full_name if uploader else None,
        )
