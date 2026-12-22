import { getHospitalDate } from "@/lib/dates";
import { matchesWords } from "@/lib/search";
import { findUser, getMockDatabase, getMockFileUrl, getNextId } from "@/mocks/database";
import type { OperationRow } from "@/mocks/tables";
import type { Operation, OperationInput } from "@/modules/operations/types";
import { matchesPatientSearch } from "@/modules/patients/search";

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
          doctor: { id: user.id, fullName: user.full_name, sex: user.sex, specialty, photoUrl: getMockFileUrl(user.photo_key) },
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

// Phase 2: GET /operations/{id}.
export async function getOperationById(operationId: number): Promise<Operation | null> {
  const row = getMockDatabase().operations.find((candidate) => candidate.id === operationId);
  return row ? toOperation(row) : null;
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
