"""Operations (T5): an operation made from a doctor's decision, its team, done / not done.

Knows nothing about HTTP. The route checked the role; which operation a caller may touch
(a patient's own, a doctor of its team) is checked here.

Rules (plan 4.4 + your T5 answers):
- the patient (or staff / admin for them) picks the time of an OPERATION decision, once (G6);
- the doctor who made the decision joins the team automatically (G14);
- an operation only needs a time: no doctor-hours check, it doesn't block his time (D12);
- only a doctor of the team adds doctors, marks it done or not done; only while scheduled;
- done needs its time to have come; not done is allowed any time;
- the patient / staff / admin can reschedule it before its time, but never cancel it
  (T7: deleting the patient cancels their operations whose time hasn't come).

Locks (each path locks ONE row, so two requests never wait for each other in a circle):
- scheduling locks the decision row (same as dialysis): the second request for one decision
  sees the first one's operation -> 409, not a 500 from the UNIQUE decision_id;
- every change of an operation locks the operation row: two changes wait in line, e.g. a
  "done" and a "reschedule" at the same moment can't both pass the "is scheduled" check.
"""

from datetime import datetime

from sqlalchemy import exists, select, update
from sqlalchemy.orm import Session

from app.core.config import HOSPITAL_TIMEZONE
from app.core.errors import ConflictError, ForbiddenError, NotFoundError
from app.core.security import AccessTokenPayload
from app.models.doctor_decision import DecisionType
from app.models.operation import Operation, OperationDoctor, OperationStatus
from app.models.user import UserRole
from app.schemas.operation import (
    OperationClose,
    OperationCreate,
    OperationReschedule,
    OperationTeamMemberAdd,
)
from app.services import appointment_service, decision_service, employee_service

# team_role of the doctor who made the decision (G14). The column is required.
DECIDING_DOCTOR_ROLE = "Deciding doctor"

NOT_AN_OPERATION_DECISION = "This is not an operation decision"
DECISION_ALREADY_USED = "This decision already has an operation"
OPERATION_NOT_FOUND = "Operation not found"
NOT_IN_TEAM = "Only a doctor of this operation's team can do this"
ONLY_SCHEDULED_CAN_CHANGE = "Only a scheduled operation can be changed"
ALREADY_STARTED = "This operation's time has already come"
NOT_STARTED_YET = "This operation's time has not come yet"
ALREADY_IN_TEAM = "This doctor is already in the team"


# ---------- scheduling from a decision ----------


def schedule_from_decision(
    db: Session, data: OperationCreate, caller: AccessTokenPayload
) -> Operation:
    patient_id = appointment_service.patient_of_booking(data.patient_id, caller)
    decision = decision_service.lock_patients_decision(db, data.decision_id, patient_id)
    if decision.decision_type != DecisionType.OPERATION:
        raise ConflictError(NOT_AN_OPERATION_DECISION)
    # A new statement AFTER the lock: sees an operation committed by a request that held it before.
    if db.scalar(select(exists().where(Operation.decision_id == decision.id))):
        raise ConflictError(DECISION_ALREADY_USED)

    operation = Operation(
        patient_id=patient_id,
        decision_id=decision.id,
        operation_name=decision.operation_name,  # what the doctor approved
        scheduled_at=data.scheduled_at,
        team=[
            OperationDoctor(
                doctor_id=decision.appointment.doctor_id,  # the doctor who decided (G14)
                team_role=DECIDING_DOCTOR_ROLE,
            )
        ],
    )
    db.add(operation)  # cascade also adds the team row
    db.commit()  # releases the decision lock
    return operation


# ---------- the patient's side: reschedule ----------


def reschedule(
    db: Session, operation_id: int, data: OperationReschedule, caller: AccessTokenPayload
) -> Operation:
    """Patient: own operations. Staff / admin: any. Only while scheduled and before its time."""
    operation = _get_locked(db, operation_id)
    if caller.role == UserRole.PATIENT and operation.patient_id != caller.user_id:
        # 404, not 403: a patient is never told that another patient's operation exists.
        raise NotFoundError(OPERATION_NOT_FOUND)
    _check_is_scheduled(operation)
    if operation.scheduled_at <= datetime.now(HOSPITAL_TIMEZONE):
        raise ConflictError(ALREADY_STARTED)
    operation.scheduled_at = data.scheduled_at
    db.commit()
    return operation


# ---------- the team's side: add a doctor, done / not done ----------


def add_team_member(
    db: Session, operation_id: int, data: OperationTeamMemberAdd, doctor_id: int
) -> Operation:
    """doctor_id = the caller (a doctor of the team); data.doctor_id = the doctor to add."""
    operation = _get_for_team_doctor(db, operation_id, doctor_id)
    employee_service.get_doctor(db, data.doctor_id)  # 404 if no such doctor
    # No race: every change of this operation holds its row lock (taken above).
    if _is_in_team(operation, data.doctor_id):
        raise ConflictError(ALREADY_IN_TEAM)
    operation.team.append(OperationDoctor(doctor_id=data.doctor_id, team_role=data.team_role))
    db.commit()
    return operation


def mark_done(db: Session, operation_id: int, data: OperationClose, doctor_id: int) -> Operation:
    """status = completed. Only once its time has come."""
    operation = _get_for_team_doctor(db, operation_id, doctor_id)
    if datetime.now(HOSPITAL_TIMEZONE) < operation.scheduled_at:
        raise ConflictError(NOT_STARTED_YET)
    _close(operation, OperationStatus.COMPLETED, data)
    db.commit()
    return operation


def mark_not_done(
    db: Session, operation_id: int, data: OperationClose, doctor_id: int
) -> Operation:
    """status = cancelled. Allowed any time (before or after its time)."""
    operation = _get_for_team_doctor(db, operation_id, doctor_id)
    _close(operation, OperationStatus.CANCELLED, data)
    db.commit()
    return operation


def _close(operation: Operation, new_status: OperationStatus, data: OperationClose) -> None:
    # outcome / notes are always empty while scheduled (nothing sets them before), so a plain
    # assignment never wipes earlier text.
    operation.status = new_status
    operation.outcome = data.outcome
    operation.notes = data.notes


# ---------- deleting the patient (T7) ----------


def cancel_patients_future_operations(db: Session, patient_id: int) -> None:
    """Every scheduled operation of this patient whose time hasn't come -> cancelled (not done).

    NOT committed here: patient_service.delete_patient commits it together with the delete.
    One UPDATE: PostgreSQL locks each row it changes, so a change of one of them at the same
    moment waits in line, like with the operation row lock.
    """
    db.execute(
        update(Operation)
        .where(
            Operation.patient_id == patient_id,
            Operation.status == OperationStatus.SCHEDULED,
            Operation.scheduled_at > datetime.now(HOSPITAL_TIMEZONE),
        )
        .values(status=OperationStatus.CANCELLED)
    )


# ---------- shared checks ----------


def _get_locked(db: Session, operation_id: int) -> Operation:
    """The operation, locked (SELECT ... FOR UPDATE). 404 if missing."""
    operation = db.scalar(select(Operation).where(Operation.id == operation_id).with_for_update())
    if operation is None:
        raise NotFoundError(OPERATION_NOT_FOUND)
    return operation


def _get_for_team_doctor(db: Session, operation_id: int, doctor_id: int) -> Operation:
    """The operation, locked, if this doctor is in its team and it is still scheduled."""
    operation = _get_locked(db, operation_id)
    if not _is_in_team(operation, doctor_id):
        raise ForbiddenError(NOT_IN_TEAM)
    _check_is_scheduled(operation)
    return operation


def _is_in_team(operation: Operation, doctor_id: int) -> bool:
    return any(member.doctor_id == doctor_id for member in operation.team)


def _check_is_scheduled(operation: Operation) -> None:
    if operation.status != OperationStatus.SCHEDULED:
        raise ConflictError(ONLY_SCHEDULED_CAN_CHANGE)
