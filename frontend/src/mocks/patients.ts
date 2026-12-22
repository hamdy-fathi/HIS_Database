import { findUser, getMockDatabase, getMockFileUrl, getNextId, storeMockFile } from "@/mocks/database";
import type { PatientSaveResult } from "@/modules/patients/api";
import type { Patient, PatientInput } from "@/modules/patients/types";

// The mock versions of the Phase 1 patient endpoints. modules/patients/api.ts calls these instead
// of the API when mock mode is on; its real code is untouched and runs when it is off.

export function toMockPatient(patientId: number): Patient | null {
  const patient = getMockDatabase().patients.find((row) => row.user_id === patientId);
  if (!patient) return null;
  const user = findUser(patientId);
  return {
    id: user.id,
    fullName: user.full_name,
    nationalId: user.nid,
    sex: user.sex,
    dateOfBirth: user.birth_date,
    phone: user.phone,
    address: patient.address,
    emergencyPhone: patient.emergency_phone,
    bloodType: patient.blood_type,
    photoUrl: getMockFileUrl(user.photo_key),
  };
}

// Newest first, like the API.
export function getAllMockPatients(): Patient[] {
  return getMockDatabase()
    .patients.map((row) => toMockPatient(row.user_id))
    .filter((patient) => patient !== null)
    .sort((first, second) => second.id - first.id);
}

export function saveMockPatient(patientId: number | null, input: PatientInput): PatientSaveResult {
  const database = getMockDatabase();
  if (database.users.some((row) => row.nid === input.nationalId && row.id !== patientId)) {
    return { patient: null, errors: { nationalId: "A person with this national ID already exists" } };
  }

  const id = patientId ?? getNextId(database.users);
  if (patientId === null) {
    database.users.push({
      id,
      role: "patient",
      full_name: "",
      nid: "",
      sex: "female",
      birth_date: "",
      phone: "",
      photo_key: null,
      created_at: new Date().toISOString(),
    });
    database.patients.push({ user_id: id, address: null, emergency_phone: null, blood_type: null, registered_by_id: null });
  }

  Object.assign(findUser(id), {
    full_name: input.fullName,
    nid: input.nationalId,
    sex: input.sex,
    birth_date: input.dateOfBirth,
    phone: input.phone,
  });
  Object.assign(database.patients.find((row) => row.user_id === id)!, {
    address: input.address,
    emergency_phone: input.emergencyPhone,
    blood_type: input.bloodType,
  });
  return { patient: toMockPatient(id)!, errors: null };
}

export async function saveMockPhoto(userId: number, photo: File): Promise<void> {
  findUser(userId).photo_key = await storeMockFile(photo);
}

// The database refuses to delete a patient that any medical table points at (ON DELETE RESTRICT).
export function deleteMockPatient(patientId: number): string | null {
  const database = getMockDatabase();
  const history = [
    { rows: database.appointments, one: "visit", many: "visits" },
    { rows: database.dialysis_schedules, one: "dialysis schedule", many: "dialysis schedules" },
    { rows: database.dialysis_sessions, one: "dialysis session", many: "dialysis sessions" },
    { rows: database.operations, one: "operation", many: "operations" },
    { rows: database.patient_files, one: "file", many: "files" },
  ]
    .map(({ rows, one, many }) => ({ one, many, count: rows.filter((row) => row.patient_id === patientId).length }))
    .filter((entry) => entry.count > 0)
    .map((entry) => `${entry.count} ${entry.count === 1 ? entry.one : entry.many}`);
  if (history.length > 0) {
    return `This patient has medical history (${history.join(", ")}), so the record must be kept.`;
  }

  database.patients = database.patients.filter((row) => row.user_id !== patientId);
  database.auth_accounts = database.auth_accounts.filter((row) => row.user_id !== patientId);
  database.users = database.users.filter((row) => row.id !== patientId);
  return null;
}
