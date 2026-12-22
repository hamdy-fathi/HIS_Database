import type { DoctorCard } from "@/modules/doctors/types";
import type { PatientCard } from "@/modules/patients/types";

export const OPERATION_STATUSES = ["scheduled", "completed", "cancelled"] as const;
export type OperationStatus = (typeof OPERATION_STATUSES)[number];

export type Operation = {
  id: number;
  patient: PatientCard;
  name: string;
  scheduledAt: string; // timestamp
  status: OperationStatus;
  isOverdue: boolean; // planned for an earlier day, but nothing recorded yet
  team: { doctor: DoctorCard; role: string }[]; // at least one, the first is shown first
  outcome: string | null;
  notes: string | null;
};

export type OperationInput = {
  patientId: number;
  name: string;
  scheduledAt: string;
  status: OperationStatus;
  team: { doctorId: number; role: string }[];
  outcome: string | null;
  notes: string | null;
};

// The API's form: an operation is made from a doctor's operation decision, which names it.
export type DecisionOperationInput = {
  patientId: number;
  decisionId: number;
  scheduledAt: string; // timestamp
};

// The API's changes of a scheduled operation. A doctor of its team records how it ended
// (completed: done; cancelled: not done) and adds doctors; reception and the admin move its time.
export type OperationResultInput = {
  status: Exclude<OperationStatus, "scheduled">;
  outcome: string | null;
  notes: string | null;
};

export type TeamMemberInput = {
  doctorId: number;
  role: string;
};
