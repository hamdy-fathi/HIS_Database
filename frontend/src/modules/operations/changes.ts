import { isMockMode } from "@/mocks/mode";
import type { User } from "@/modules/auth/types";
import { can } from "@/modules/auth/permissions";
import type { Operation } from "@/modules/operations/types";

export type OperationChanges = {
  canRecord: boolean; // done or not done, with the outcome
  canAddDoctor: boolean;
  canMove: boolean; // a new time
};

// What the signed-in person may change on one operation, by the API's rules
// (backend/app/services/operation_service.py): only a scheduled one changes; a doctor of its team
// records it and adds doctors; reception and the admin move it until its time comes.
// Mock mode's edit form changes everything, so it allows all of it.
export function getOperationChanges(user: User | null, operation: Operation, now: string): OperationChanges {
  if (!user || !can(user, "editOperations")) return { canRecord: false, canAddDoctor: false, canMove: false };
  if (isMockMode) return { canRecord: true, canAddDoctor: true, canMove: true };

  const isScheduled = operation.status === "scheduled";
  const isInTeam = user.role === "doctor" && operation.team.some(({ doctor }) => doctor.id === user.id);
  return {
    canRecord: isScheduled && isInTeam,
    canAddDoctor: isScheduled && isInTeam,
    canMove: isScheduled && (user.role === "staff" || user.role === "admin") && operation.scheduledAt > now,
  };
}
