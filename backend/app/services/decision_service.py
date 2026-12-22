"""A doctor's decisions (doctor_decisions) at the end of a visit: dialysis or an operation.

Knows nothing about HTTP. Rules (G3): only on a COMPLETED visit, only by THAT visit's doctor,
and only while the visit still has its patient (not deleted).
A visit can have several decisions (e.g. dialysis AND an operation).
No lock: a completed visit never changes status again, so the check can't go stale.
"""

from sqlalchemy.orm import Session

from app.core.errors import ConflictError
from app.models.appointment import AppointmentStatus
from app.models.doctor_decision import DoctorDecision
from app.schemas.decision import DialysisDecisionCreate, OperationDecisionCreate
from app.services import appointment_service

VISIT_NOT_COMPLETED = "A decision needs a completed visit"


def create_decision(
    db: Session,
    doctor_id: int,
    appointment_id: int,
    data: DialysisDecisionCreate | OperationDecisionCreate,
) -> DoctorDecision:
    visit = appointment_service.get_appointment(db, appointment_id)
    appointment_service.check_is_visit_doctor(visit, doctor_id)
    if visit.status != AppointmentStatus.COMPLETED:
        raise ConflictError(VISIT_NOT_COMPLETED)
    if visit.patient_id is None:
        # A decision for a deleted patient could never become a schedule or an operation.
        raise ConflictError(appointment_service.PATIENT_DELETED)
    # The schema has exactly the columns of its decision_type (DB CHECK columns_match_type).
    decision = DoctorDecision(appointment_id=visit.id, **data.model_dump())
    db.add(decision)
    db.commit()
    return decision
