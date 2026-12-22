"""HTTP endpoints for /operations (T5). Which operation a caller may touch (a patient's own,
a doctor of its team; the admin: any) is checked in the service."""

from typing import Annotated

from fastapi import APIRouter, Query, status

from app.api.deps import BookingUser, DbSession, DoctorOrAdminUser, EmployeeUser
from app.models.operation import OperationStatus
from app.schemas.operation import (
    OperationClose,
    OperationCreate,
    OperationRename,
    OperationReschedule,
    OperationTeamMemberAdd,
)
from app.schemas.patient_history import OperationRead
from app.services import operation_service

router = APIRouter(prefix="/operations", tags=["operations"])


@router.get("")
def list_operations(
    db: DbSession,
    _employee: EmployeeUser,
    patient_id: int | None = None,
    # ?status=scheduled&status=completed. Left out = every status.
    statuses: Annotated[list[OperationStatus] | None, Query(alias="status")] = None,
) -> list[OperationRead]:
    """Every operation by time, soonest first."""
    operations = operation_service.list_operations(db, patient_id, statuses or ())
    return [OperationRead.from_operation(operation) for operation in operations]


@router.get("/{operation_id}")
def get_operation(operation_id: int, db: DbSession, _employee: EmployeeUser) -> OperationRead:
    return OperationRead.from_operation(operation_service.get_operation(db, operation_id))


@router.patch("/{operation_id}")
def rename_operation(
    operation_id: int, data: OperationRename, db: DbSession, caller: EmployeeUser
) -> OperationRead:
    """Fix the name: staff, the admin, or a doctor of the team. Only while it is scheduled."""
    operation = operation_service.rename(db, operation_id, data, caller)
    return OperationRead.from_operation(operation)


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
    operation_id: int, data: OperationTeamMemberAdd, db: DbSession, caller: DoctorOrAdminUser
) -> OperationRead:
    operation = operation_service.add_team_member(db, operation_id, data, caller)
    return OperationRead.from_operation(operation)


@router.delete("/{operation_id}/team/{doctor_id}")
def remove_operation_team_member(
    operation_id: int, doctor_id: int, db: DbSession, caller: DoctorOrAdminUser
) -> OperationRead:
    """Take a doctor off the team. The last doctor can't be removed (409)."""
    operation = operation_service.remove_team_member(db, operation_id, doctor_id, caller)
    return OperationRead.from_operation(operation)


@router.post("/{operation_id}/complete")
def complete_operation(
    operation_id: int, data: OperationClose, db: DbSession, caller: DoctorOrAdminUser
) -> OperationRead:
    """Done (status = completed)."""
    operation = operation_service.mark_done(db, operation_id, data, caller)
    return OperationRead.from_operation(operation)


@router.post("/{operation_id}/cancel")
def cancel_operation(
    operation_id: int, data: OperationClose, db: DbSession, caller: DoctorOrAdminUser
) -> OperationRead:
    """Not done (status = cancelled)."""
    operation = operation_service.mark_not_done(db, operation_id, data, caller)
    return OperationRead.from_operation(operation)
