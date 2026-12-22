"""A doctor's decisions (doctor_decisions) at the end of a visit: dialysis or an operation.

Knows nothing about HTTP. Rules (G3): only on a COMPLETED visit, only by THAT visit's doctor,
and only while the visit still has its patient (not deleted).
A visit can have several decisions (e.g. dialysis AND an operation).
"""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ConflictError, NotFoundError
from app.core.security import AccessTokenPayload
from app.models.appointment import Appointment, AppointmentStatus
from app.models.doctor_decision import DoctorDecision
from app.schemas.decision import DialysisDecisionCreate, OperationDecisionCreate
from app.services import appointment_service

VISIT_NOT_COMPLETED = "A decision needs a completed visit"
DECISION_NOT_FOUND = "Decision not found for this patient"


def create_decision(
    db: Session,
    caller: AccessTokenPayload,
    appointment_id: int,
    data: DialysisDecisionCreate | OperationDecisionCreate,
) -> DoctorDecision:
    """No lock: a completed visit never changes status again, so the check can't go stale."""
    visit = appointment_service.get_appointment(db, appointment_id)
    appointment_service.check_is_visit_doctor(visit, caller)  # its doctor, or the admin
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


def lock_patients_decision(db: Session, decision_id: int, patient_id: int) -> DoctorDecision:
    """SELECT ... FOR UPDATE on the decision, if it is THIS patient's. Else 404.

    Used before turning a decision into a dialysis schedule or an operation: two requests
    for one decision then go one at a time, and the second sees the first one's row -> 409
    (instead of a 500 from the UNIQUE decision_id).
    The patient of a decision is the patient of its visit. A patient asking for another
    patient's decision gets 404 (never told it exists); so does a deleted patient's decision.
    """
    decision = db.scalar(
        select(DoctorDecision)
        .join(DoctorDecision.appointment)
        .where(DoctorDecision.id == decision_id, Appointment.patient_id == patient_id)
        .with_for_update(of=DoctorDecision)  # lock the decision row only, not the visit
    )
    if decision is None:
        raise NotFoundError(DECISION_NOT_FOUND)
    return decision
