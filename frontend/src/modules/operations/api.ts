import { fetchEveryPage, sendApiChange, type ApiRefusal } from "@/lib/api-client";
import { getHospitalDate, toUtc } from "@/lib/dates";
import { matchesWords } from "@/lib/search";
import { findUser, getMockDatabase, getMockFileUrl, getNextId } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import type { OperationRow } from "@/mocks/tables";
import { getDoctors } from "@/modules/doctors/api";
import type { Doctor } from "@/modules/doctors/types";
import type {
  DecisionOperationInput,
  Operation,
  OperationInput,
  OperationResultInput,
  TeamMemberInput,
} from "@/modules/operations/types";
import { getPatientById } from "@/modules/patients/api";
import { matchesPatientSearch } from "@/modules/patients/search";
import type { PatientCard } from "@/modules/patients/types";

// On the API: one patient's operations (GET /patients/{id}/operations, where an operation's page finds
// it), booking one from a doctor's decision, moving its time, and its team's changes (add a doctor,
// done / not done). It has no list of every operation and doesn't change the name or remove doctors:
// those functions are mock mode only, and their screens are hidden on the API (auth/permissions.ts).

// The API's operation (OperationRead in backend/app/schemas/patient_history.py).
type OperationRead = {
  id: number;
  decision_id: number;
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

// Planned operations soonest first, or finished and cancelled ones newest first.
// query: the patient's name or ID, or the operation's name. Phase 2: GET /operations?view=&q=.
export async function getOperations(view: "planned" | "past", query = ""): Promise<Operation[]> {
  const operations = getMockDatabase()
    .operations.filter((row) => (row.status === "scheduled") === (view === "planned"))
    .sort((first, second) => first.scheduled_at.localeCompare(second.scheduled_at))
    .map(toOperation)
    .filter(({ patient, name }) => matchesPatientSearch(patient, query) || matchesWords(name, query));
  return view === "planned" ? operations : operations.reverse();
}

// The API has no GET for one operation: it is found among its patient's operations (patientId, from
// the URL). Mock mode finds it by its id alone.
export async function getOperationById(operationId: number, patientId: number | null): Promise<Operation | null> {
  if (isMockMode) {
    const row = getMockDatabase().operations.find((candidate) => candidate.id === operationId);
    return row ? toOperation(row) : null;
  }

  if (!patientId) return null;
  const patient = await getPatientById(patientId);
  if (!patient) return null;
  const [rows, doctors] = await Promise.all([fetchEveryPage<OperationRead>(`/patients/${patientId}/operations`), getDoctors()]);
  const row = rows.find((candidate) => candidate.id === operationId);
  const card = { id: patient.id, fullName: patient.fullName, sex: patient.sex, photoUrl: patient.photoUrl };
  return row ? toApiOperation(row, card, doctors) : null;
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
export async function createOperationFromDecision(
  input: DecisionOperationInput,
): Promise<{ operationId: number; error: null } | { operationId: null; error: ApiRefusal }> {
  if (isMockMode) throw new Error("Operations from a decision need the real API.");

  const { saved, error } = await sendApiChange<OperationRead>("/operations", {
    decision_id: input.decisionId,
    patient_id: input.patientId,
    scheduled_at: input.scheduledAt,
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

// A doctor of the team records how a scheduled operation ended: POST /operations/{id}/complete (only
// once its time has come) or /cancel (not done, any time). Mock mode uses saveOperation.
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
