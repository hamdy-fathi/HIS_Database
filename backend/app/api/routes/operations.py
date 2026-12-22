"""HTTP endpoints for /operations (T5). Which operation a caller may touch (a patient's own,
a doctor of its team) is checked in the service."""

from fastapi import APIRouter, status

from app.api.deps import BookingUser, DbSession, DoctorUser
from app.schemas.operation import (
    OperationClose,
    OperationCreate,
    OperationReschedule,
    OperationTeamMemberAdd,
)
from app.schemas.patient_history import OperationRead
from app.services import operation_service

router = APIRouter(prefix="/operations", tags=["operations"])


@router.post("", status_code=status.HTTP_201_CREATED)
def schedule_operation(data: OperationCreate, db: DbSession, caller: BookingUser) -> OperationRead:
    """The patient (or staff / admin for them) picks the time of an operation decision."""
    operation = operation_service.schedule_from_decision(db, data, caller)
    return OperationRead.from_operation(operation)


@router.patch("/{operation_id}/reschedule")
def reschedule_operation(
    operation_id: int, data: OperationReschedule, db: DbSession, caller: BookingUser
) -> OperationRead:
    operation = operation_service.reschedule(db, operation_id, data, caller)
    return OperationRead.from_operation(operation)


@router.post("/{operation_id}/team")
def add_operation_team_member(
    operation_id: int, data: OperationTeamMemberAdd, db: DbSession, doctor: DoctorUser
) -> OperationRead:
    operation = operation_service.add_team_member(db, operation_id, data, doctor.user_id)
    return OperationRead.from_operation(operation)


@router.post("/{operation_id}/complete")
def complete_operation(
    operation_id: int, data: OperationClose, db: DbSession, doctor: DoctorUser
) -> OperationRead:
    """Done (status = completed)."""
    operation = operation_service.mark_done(db, operation_id, data, doctor.user_id)
    return OperationRead.from_operation(operation)


@router.post("/{operation_id}/cancel")
def cancel_operation(
    operation_id: int, data: OperationClose, db: DbSession, doctor: DoctorUser
) -> OperationRead:
    """Not done (status = cancelled)."""
    operation = operation_service.mark_not_done(db, operation_id, data, doctor.user_id)
    return OperationRead.from_operation(operation)
