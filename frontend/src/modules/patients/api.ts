import { cache } from "react";
import { getHospitalDate, toTimestamp } from "@/lib/dates";
import { API_URL, apiFetch, readApiError } from "@/lib/api-client";
import { getMockDatabase, findUser } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import { deleteMockPatient, getAllMockPatients, saveMockPatient, saveMockPhoto, toMockPatient } from "@/mocks/patients";
import { FILE_KIND_LABELS } from "@/modules/patient-files/types";
import type { BloodType, HistoryEntry, Patient, PatientInput, PatientsPage, Sex } from "@/modules/patients/types";
import { matchesPatientSearch } from "@/modules/patients/search";
import type { PatientField, PatientFieldErrors } from "@/modules/patients/validation";

export const PATIENTS_PER_PAGE = 10; // one waiting room: ten chairs, and about one screen of rows

// The API's patient object (backend/docs/api-endpoints.md, section 6).
type PatientRead = {
  id: number;
  full_name: string;
  nid: string;
  sex: Sex;
  birth_date: string;
  phone: string;
  address: string | null;
  emergency_phone: string | null;
  blood_type: BloodType | null;
  photo_url: string | null;
};

// API field name → form field name, to show the API's validation messages next to the right field.
const FORM_FIELDS: Record<string, PatientField> = {
  full_name: "fullName",
  nid: "nationalId",
  sex: "sex",
  birth_date: "dateOfBirth",
  phone: "phone",
  address: "address",
  emergency_phone: "emergencyPhone",
  blood_type: "bloodType",
  photo: "photo",
};

// A save either returns the patient or the problems to show on the form.
export type PatientSaveResult = { patient: Patient; errors: null } | { patient: null; errors: PatientFieldErrors };

function toPatient(patient: PatientRead): Patient {
  return {
    id: patient.id,
    fullName: patient.full_name,
    nationalId: patient.nid,
    sex: patient.sex,
    dateOfBirth: patient.birth_date,
    phone: patient.phone,
    address: patient.address,
    emergencyPhone: patient.emergency_phone,
    bloodType: patient.blood_type,
    // The API returns a path; the <img> loads it straight from the API with the login cookie.
    photoUrl: patient.photo_url ? `${API_URL}${patient.photo_url}` : null,
  };
}

function toPatientBody(input: PatientInput): string {
  return JSON.stringify({
    full_name: input.fullName,
    nid: input.nationalId,
    sex: input.sex,
    birth_date: input.dateOfBirth,
    phone: input.phone,
    address: input.address,
    emergency_phone: input.emergencyPhone,
    blood_type: input.bloodType,
  });
}

// 422 → a message per field; 409 → the national ID is taken. Anything else is unexpected.
async function readSaveErrors(response: Response): Promise<PatientFieldErrors> {
  const { message, fieldErrors } = await readApiError(response);
  if (response.status === 409) return { nationalId: message };
  if (response.status !== 422) throw new Error(message);

  const errors: PatientFieldErrors = {};
  for (const [apiField, fieldMessage] of Object.entries(fieldErrors)) {
    const formField = FORM_FIELDS[apiField];
    if (formField) errors[formField] = fieldMessage;
  }
  return errors;
}

// cache(): the list and the waiting room in the header ask for the same page in one render;
// this sends one request for both.
const fetchPatientsPage = cache(async (page: number): Promise<{ items: PatientRead[]; total: number }> => {
  const response = await apiFetch(`/patients?page=${page}&page_size=${PATIENTS_PER_PAGE}`);
  if (!response.ok) throw new Error((await readApiError(response)).message);
  return response.json();
});

// The API can't search yet, so a search reads every patient once per render and filters here.
// When GET /patients takes a search text, send it there and delete this.
const fetchAllPatients = cache(async (): Promise<Patient[]> => {
  const pageSize = 100; // the API's largest page
  const patients: Patient[] = [];
  for (let page = 1; ; page++) {
    const response = await apiFetch(`/patients?page=${page}&page_size=${pageSize}`);
    if (!response.ok) throw new Error((await readApiError(response)).message);
    const { items, total }: { items: PatientRead[]; total: number } = await response.json();
    patients.push(...items.map(toPatient));
    if (items.length === 0 || patients.length >= total) return patients;
  }
});

function toPatientsPage(patients: Patient[], page: number): PatientsPage {
  const totalPages = Math.max(1, Math.ceil(patients.length / PATIENTS_PER_PAGE));
  const validPage = Math.min(page, totalPages);
  const start = (validPage - 1) * PATIENTS_PER_PAGE;
  return {
    patients: patients.slice(start, start + PATIENTS_PER_PAGE),
    page: validPage,
    totalPages,
    totalPatients: patients.length,
    firstIndex: start + 1,
  };
}

// Newest patients first. A page after the last one is moved to the last page.
export async function getPatients({ page, query = "" }: { page: number; query?: string }): Promise<PatientsPage> {
  if (isMockMode || query) {
    const patients = isMockMode ? getAllMockPatients() : await fetchAllPatients();
    return toPatientsPage(query ? patients.filter((patient) => matchesPatientSearch(patient, query)) : patients, page);
  }

  let result = await fetchPatientsPage(page);
  const totalPages = Math.max(1, Math.ceil(result.total / PATIENTS_PER_PAGE));
  const validPage = Math.min(page, totalPages);
  if (validPage !== page) result = await fetchPatientsPage(validPage);

  return {
    patients: result.items.map(toPatient),
    page: validPage,
    totalPages,
    totalPatients: result.total,
    firstIndex: (validPage - 1) * PATIENTS_PER_PAGE + 1,
  };
}

export async function getPatientById(patientId: number): Promise<Patient | null> {
  if (isMockMode) return toMockPatient(patientId);

  const response = await apiFetch(`/patients/${patientId}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error((await readApiError(response)).message);
  return toPatient(await response.json());
}

export async function createPatient(input: PatientInput): Promise<PatientSaveResult> {
  if (isMockMode) return saveMockPatient(null, input);

  const response = await apiFetch("/patients", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: toPatientBody(input),
  });
  if (!response.ok) return { patient: null, errors: await readSaveErrors(response) };
  return { patient: toPatient(await response.json()), errors: null };
}

// Sends the whole form: an optional field left empty is cleared on the API.
export async function updatePatient(patientId: number, input: PatientInput): Promise<PatientSaveResult> {
  if (isMockMode) return saveMockPatient(patientId, input);

  const response = await apiFetch(`/patients/${patientId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: toPatientBody(input),
  });
  if (!response.ok) return { patient: null, errors: await readSaveErrors(response) };
  return { patient: toPatient(await response.json()), errors: null };
}

// Uploads or replaces the photo. Returns the problem to show, or null when it worked.
export async function uploadPatientPhoto(patientId: number, photo: File): Promise<string | null> {
  if (isMockMode) {
    await saveMockPhoto(patientId, photo);
    return null;
  }

  const formData = new FormData();
  formData.append("photo", photo);
  const response = await apiFetch(`/patients/${patientId}/photo`, { method: "PUT", body: formData });
  if (response.ok) return null;
  return (await readApiError(response)).message;
}

// Returns the reason when the record can't be deleted, or null when it is gone.
// A patient that is already gone (404) counts as deleted.
export async function deletePatient(patientId: number): Promise<string | null> {
  if (isMockMode) return deleteMockPatient(patientId);

  const response = await apiFetch(`/patients/${patientId}`, { method: "DELETE" });
  if (response.ok || response.status === 404) return null;
  const { message } = await readApiError(response);
  if (response.status === 409) return message; // the patient has medical history
  throw new Error(message);
}

// Everything that has a date: visits, dialysis sessions, operations and files, newest first.
// Phase 2: GET /patients/{id}/history. The whole list; the profile decides what is coming up and what is past.
export async function getPatientHistory(patientId: number): Promise<HistoryEntry[]> {
  const database = getMockDatabase();
  const today = getHospitalDate(new Date());
  const doctorName = (doctorId: number) => `Dr. ${findUser(doctorId).full_name}`;
  const isBeforeToday = (timestamp: string) => getHospitalDate(timestamp) < today;
  const ownRows = <Row extends { patient_id: number }>(rows: Row[]) => rows.filter((row) => row.patient_id === patientId);

  const visits = ownRows(database.appointments).map((row): HistoryEntry => ({
    id: row.id,
    kind: "visit",
    timestamp: row.scheduled_at,
    title: `${row.type === "follow_up" ? "Follow-up" : "Consultation"} with ${doctorName(row.doctor_id)}`,
    status: row.status === "booked" ? "planned" : row.status === "completed" ? "done" : "cancelled",
    isOverdue: row.status === "booked" && isBeforeToday(row.scheduled_at),
    outcome: row.outcome,
    facts: [],
    notes: row.notes,
  }));

  // Sessions cancelled ahead of time (the schedule ended) never happened, so they are not history.
  const happened = ownRows(database.dialysis_sessions).filter((row) => row.status !== "cancelled" || row.session_date <= today);
  const sessions = happened.map((row): HistoryEntry => {
    const schedule = database.dialysis_schedules.find((candidate) => candidate.id === row.schedule_id);
    const timestamp = row.started_at ?? toTimestamp(row.session_date, schedule?.start_time ?? "08:00");
    const facts = [
      row.pre_weight_kg && row.post_weight_kg && `Weight ${Number(row.pre_weight_kg)} to ${Number(row.post_weight_kg)} kg`,
      row.pre_bp_systolic && row.post_bp_systolic &&
        `Blood pressure ${row.pre_bp_systolic}/${row.pre_bp_diastolic} to ${row.post_bp_systolic}/${row.post_bp_diastolic}`,
      row.fluid_removed_ml !== null && `Fluid removed ${row.fluid_removed_ml.toLocaleString("en-GB")} ml`,
    ];
    return {
      id: row.id,
      kind: "session",
      timestamp,
      title: `Dialysis session with ${doctorName(row.doctor_id)}`,
      status: row.status === "scheduled" ? "planned" : row.status === "completed" ? "done" : row.status,
      isOverdue: row.status === "scheduled" && row.session_date < today,
      outcome: null,
      facts: facts.filter((fact) => typeof fact === "string"),
      notes: row.notes,
    };
  });

  const operations = ownRows(database.operations).map((row): HistoryEntry => {
    const team = database.operation_doctors.filter((member) => member.operation_id === row.id);
    return {
      id: row.id,
      kind: "operation",
      timestamp: row.scheduled_at,
      title: row.operation_name,
      status: row.status === "scheduled" ? "planned" : row.status === "completed" ? "done" : "cancelled",
      isOverdue: row.status === "scheduled" && isBeforeToday(row.scheduled_at),
      outcome: row.outcome,
      facts: team.map((member) => `${doctorName(member.doctor_id)}, ${member.team_role.toLowerCase()}`),
      notes: row.notes,
    };
  });

  const files = ownRows(database.patient_files).map((row): HistoryEntry => ({
    id: row.id,
    kind: "file",
    timestamp: row.uploaded_at,
    title: row.original_filename,
    status: "added",
    isOverdue: false,
    outcome: null,
    facts: [FILE_KIND_LABELS[row.file_kind]],
    notes: null,
  }));

  return [...visits, ...sessions, ...operations, ...files].sort((first, second) =>
    second.timestamp.localeCompare(first.timestamp),
  );
}
