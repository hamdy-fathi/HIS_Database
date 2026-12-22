import { apiFetch, readApiError, sendApiChange, type ApiRefusal } from "@/lib/api-client";
import { getHospitalDate, toUtc } from "@/lib/dates";
import { matchesWords } from "@/lib/search";
import { findUser, getMockDatabase, getMockFileUrl, getNextId } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import type { OperationRow } from "@/mocks/tables";
import { getDoctors } from "@/modules/doctors/api";
import type { Doctor } from "@/modules/doctors/types";
import type {
  Operation,
  OperationInput,
  OperationResultInput,
  TeamMemberInput,
} from "@/modules/operations/types";
import { getPatientCards } from "@/modules/patients/api";
import { matchesPatientSearch } from "@/modules/patients/search";
import type { PatientCard } from "@/modules/patients/types";

// On the API: the list of operations, one operation, booking one from a doctor's decision, moving its
// time, renaming it, and its team's changes (add or remove a doctor, done / not done). Mock mode edits
// a whole operation in one form instead (saveOperation).

// The API's operation (OperationRead in backend/app/schemas/patient_history.py).
type OperationRead = {
  id: number;
  decision_id: number;
  patient_id: number | null; // null: the patient's record was deleted
  patient_name: string | null;
  operation_name: string;
  scheduled_at: string;
  status: Operation["status"];
  outcome: string | null;
  notes: string | null;
  team: { doctor_id: number; doctor_name: string; team_role: string }[];
};

// The team's photos and specialties come from the doctors list; the operation names each doctor only.
function toApiOperation(row: OperationRead, patient: PatientCard, doctors: Doctor[]): Operation {
  const scheduledAt = toUtc(row.scheduled_at);
  return {
    id: row.id,
    patient,
    name: row.operation_name,
    scheduledAt,
    status: row.status,
    isOverdue: row.status === "scheduled" && getHospitalDate(scheduledAt) < getHospitalDate(new Date()),
    team: row.team.map((member) => {
      const doctor = doctors.find((candidate) => candidate.id === member.doctor_id);
      return {
        doctor: doctor ?? { id: member.doctor_id, fullName: member.doctor_name, specialty: "", photoUrl: null },
        role: member.team_role,
      };
    }),
    outcome: row.outcome,
    notes: row.notes,
  };
}

function toOperation(row: OperationRow): Operation {
  const database = getMockDatabase();
  const patient = findUser(row.patient_id);
  return {
    id: row.id,
    patient: { id: patient.id, fullName: patient.full_name, sex: patient.sex, photoUrl: getMockFileUrl(patient.photo_key) },
    name: row.operation_name,
    scheduledAt: row.scheduled_at,
    status: row.status,
    isOverdue: row.status === "scheduled" && getHospitalDate(row.scheduled_at) < getHospitalDate(new Date()),
    team: database.operation_doctors
      .filter((member) => member.operation_id === row.id)
      .map((member) => {
        const user = findUser(member.doctor_id);
        const specialty = database.doctors.find((doctor) => doctor.user_id === user.id)?.specialty ?? "";
        return {
          doctor: { id: user.id, fullName: user.full_name, specialty, photoUrl: getMockFileUrl(user.photo_key) },
          role: member.team_role,
        };
      }),
    outcome: row.outcome,
    notes: row.notes,
  };
}

// An operation's screens are about its patient, so one whose patient's record was deleted is left out.
async function toApiOperations(rows: OperationRead[]): Promise<Operation[]> {
  const patientIds = rows.flatMap((row) => (row.patient_id === null ? [] : [row.patient_id]));
  const [patients, doctors] = await Promise.all([getPatientCards(patientIds), getDoctors()]);
  return rows.flatMap((row) => {
    const patient = row.patient_id === null ? undefined : patients.get(row.patient_id);
    return patient ? [toApiOperation(row, patient, doctors)] : [];
  });
}

// Every operation, the latest first. query: the patient's name or ID, or the operation's name.
export async function getOperations(query = ""): Promise<Operation[]> {
  if (!isMockMode) {
    const response = await apiFetch("/operations");
    if (!response.ok) throw new Error((await readApiError(response)).message);
    const rows: OperationRead[] = await response.json(); // soonest first
    // The API doesn't search yet: match the names each row carries, before fetching the patients' cards.
    const found = rows.filter(
      (row) =>
        (row.patient_id !== null && matchesPatientSearch({ id: row.patient_id, fullName: row.patient_name ?? "" }, query)) ||
        matchesWords(row.operation_name, query),
    );
    return (await toApiOperations(found)).reverse(); // the API sends the soonest first
  }
  return getMockDatabase()
    .operations.toSorted((first, second) => second.scheduled_at.localeCompare(first.scheduled_at))
    .map(toOperation)
    .filter(({ patient, name }) => matchesPatientSearch(patient, query) || matchesWords(name, query));
}

export async function getOperationById(operationId: number): Promise<Operation | null> {
  if (isMockMode) {
    const row = getMockDatabase().operations.find((candidate) => candidate.id === operationId);
    return row ? toOperation(row) : null;
  }

  const response = await apiFetch(`/operations/${operationId}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error((await readApiError(response)).message);
  return (await toApiOperations([await response.json()]))[0] ?? null;
}

// Saves a new operation (operationId null) or replaces one, with its team.
// Phase 2: POST /operations, PUT /operations/{id}.
export async function saveOperation(operationId: number | null, input: OperationInput): Promise<number> {
  const database = getMockDatabase();
  const id = operationId ?? getNextId(database.operations);
  const row: OperationRow = {
    id,
    patient_id: input.patientId,
    operation_name: input.name,
    scheduled_at: input.scheduledAt,
    status: input.status,
    outcome: input.outcome,
    notes: input.notes,
  };
  database.operations = [...database.operations.filter((candidate) => candidate.id !== id), row];
  database.operation_doctors = [
    ...database.operation_doctors.filter((member) => member.operation_id !== id),
    ...input.team.map((member) => ({ operation_id: id, doctor_id: member.doctorId, team_role: member.role })),
  ];
  return id;
}

// Reception or the admin picks the time of a doctor's operation decision: POST /operations. The name
// comes from the decision, and the deciding doctor joins the team himself. Mock mode uses saveOperation.
// patientId: null when the patient books their own (the API takes them from the sign-in).
export async function createOperationFromDecision(
  decisionId: number,
  patientId: number | null,
  scheduledAt: string,
): Promise<{ operationId: number; error: null } | { operationId: null; error: ApiRefusal }> {
  if (isMockMode) throw new Error("Operations from a decision need the real API.");

  const { saved, error } = await sendApiChange<OperationRead>("/operations", {
    decision_id: decisionId,
    patient_id: patientId ?? undefined,
    scheduled_at: scheduledAt,
  });
  if (error) return { operationId: null, error };
  return { operationId: saved.id, error: null };
}

// Reception or the admin moves a scheduled operation whose time hasn't come: PATCH
// /operations/{id}/reschedule. Mock mode uses saveOperation.
export async function rescheduleOperation(operationId: number, scheduledAt: string): Promise<ApiRefusal | null> {
  if (isMockMode) throw new Error("Moving an operation this way needs the real API.");
  return (await sendApiChange(`/operations/${operationId}/reschedule`, { scheduled_at: scheduledAt }, "PATCH")).error;
}

// A doctor of the team records how a scheduled operation ended: POST /operations/{id}/complete or
// /cancel (not done), both at any time. Mock mode uses saveOperation.
export async function recordOperationResult(operationId: number, input: OperationResultInput): Promise<ApiRefusal | null> {
  if (isMockMode) throw new Error("Recording an operation this way needs the real API.");
  const action = input.status === "completed" ? "complete" : "cancel";
  return (await sendApiChange(`/operations/${operationId}/${action}`, { outcome: input.outcome, notes: input.notes })).error;
}

// A doctor of the team adds another doctor to it: POST /operations/{id}/team. Mock mode uses saveOperation.
export async function addTeamMember(operationId: number, input: TeamMemberInput): Promise<ApiRefusal | null> {
  if (isMockMode) throw new Error("Adding a doctor this way needs the real API.");
  return (await sendApiChange(`/operations/${operationId}/team`, { doctor_id: input.doctorId, team_role: input.role })).error;
}

// Reception, the admin or a doctor of the team corrects the name of a scheduled operation:
// PATCH /operations/{id}. Mock mode uses saveOperation.
export async function renameOperation(operationId: number, name: string): Promise<ApiRefusal | null> {
  if (isMockMode) throw new Error("Renaming an operation this way needs the real API.");
  return (await sendApiChange(`/operations/${operationId}`, { operation_name: name }, "PATCH")).error;
}

// A doctor of the team or the admin takes a doctor off it, never the last one:
// DELETE /operations/{id}/team/{doctor_id}. Mock mode uses saveOperation.
export async function removeTeamMember(operationId: number, doctorId: number): Promise<ApiRefusal | null> {
  if (isMockMode) throw new Error("Removing a doctor this way needs the real API.");
  return (await sendApiChange(`/operations/${operationId}/team/${doctorId}`, undefined, "DELETE")).error;
}
