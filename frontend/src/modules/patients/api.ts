import { io } from "next/cache";
import { cache } from "react";
import { formatDate, formatDuration, getHospitalDate, toTimestamp, toUtc } from "@/lib/dates";
import { apiFetch, fetchEveryPage, readApiError, toApiPhotoUrl, toFormFieldErrors } from "@/lib/api-client";
import { getMockUser } from "@/mocks/auth";
import { getMockDatabase, findUser } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import { deleteMockPatient, getAllMockPatients, saveMockPatient, saveMockPhoto, toMockPatient } from "@/mocks/patients";
import type { Decision, DecisionType } from "@/modules/appointments/types";
import { formatDoctorName } from "@/modules/doctors/types";
import { getPatientFiles } from "@/modules/patient-files/api";
import { FILE_KIND_LABELS, type PatientFile } from "@/modules/patient-files/types";
import type {
  BloodType,
  HistoryEntry,
  OwnDetailsInput,
  Patient,
  PatientCard,
  PatientInput,
  PatientOwner,
  PatientsPage,
  Sex,
} from "@/modules/patients/types";
import { matchesPatientSearch } from "@/modules/patients/search";
import type { OwnDetailsFieldErrors, PatientField, PatientFieldErrors } from "@/modules/patients/validation";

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

// The API's patient history rows (backend/app/schemas/patient_history.py). Times are ISO 8601.
type AppointmentRead = {
  id: number;
  type: "consultation" | "follow_up";
  status: "booked" | "completed" | "cancelled";
  doctor_id: number;
  doctor_name: string;
  scheduled_at: string;
  outcome: string | null;
  notes: string | null;
  price_paid: string | null; // EGP, a decimal sent as text
};

type DoctorDecisionRead = {
  id: number;
  doctor_id: number;
  doctor_name: string;
  decision_type: "dialysis" | "operation";
  sessions_per_week: number | null;
  duration_minutes: number | null;
  end_date: string | null;
  operation_name: string | null;
  notes: string | null;
  created_at: string;
};

type DialysisSessionRead = {
  id: number;
  session_date: string;
  status: "scheduled" | "completed" | "missed" | "cancelled";
  doctor_id: number;
  doctor_name: string;
  started_at: string | null;
  pre_weight_kg: string | null;
  post_weight_kg: string | null;
  pre_bp_systolic: number | null;
  pre_bp_diastolic: number | null;
  post_bp_systolic: number | null;
  post_bp_diastolic: number | null;
  fluid_removed_ml: number | null;
  notes: string | null;
};

type OperationRead = {
  id: number;
  decision_id: number;
  operation_name: string;
  scheduled_at: string;
  status: "scheduled" | "completed" | "cancelled";
  outcome: string | null;
  notes: string | null;
  team: { doctor_id: number; doctor_name: string; team_role: string }[];
};

// API field name → form field name, to show the API's validation messages next to the right field.
// Also used by the patient's own registration (auth), which sends the same fields.
export const PATIENT_FORM_FIELDS: Record<string, PatientField> = {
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
    photoUrl: toApiPhotoUrl(patient.photo_url),
  };
}

// The patient's details as the API names them. Also the first part of a patient's own registration.
export function toPatientFields(input: PatientInput) {
  return {
    full_name: input.fullName,
    nid: input.nationalId,
    sex: input.sex,
    birth_date: input.dateOfBirth,
    phone: input.phone,
    address: input.address,
    emergency_phone: input.emergencyPhone,
    blood_type: input.bloodType,
  };
}

function toPatientBody(input: PatientInput): string {
  return JSON.stringify(toPatientFields(input));
}

// 422 → a message per field; 409 → the national ID is taken. Anything else is unexpected.
async function readSaveErrors(response: Response): Promise<PatientFieldErrors> {
  const { message, fieldErrors } = await readApiError(response);
  if (response.status === 409) return { nationalId: message };
  if (response.status !== 422) throw new Error(message);
  return toFormFieldErrors(fieldErrors, PATIENT_FORM_FIELDS);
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
  return (await fetchEveryPage<PatientRead>("/patients")).map(toPatient);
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

// The cards of several patients, by id (once each). For lists whose rows name the patient only:
// the photo, and the sex (how a patient is drawn), come from each record. A deleted record is left out.
export async function getPatientCards(patientIds: number[]): Promise<Map<number, PatientCard>> {
  const patients = await Promise.all([...new Set(patientIds)].map(getPatientById));
  return new Map(
    patients
      .filter((patient) => patient !== null)
      .map((patient) => [patient.id, { id: patient.id, fullName: patient.fullName, sex: patient.sex, photoUrl: patient.photoUrl }]),
  );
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

// The signed-in patient changes how to reach them: PUT /patients/me. Sends all three: an optional
// one left empty is cleared. Returns a message per field, or null when it worked.
export async function updateMyDetails(input: OwnDetailsInput): Promise<OwnDetailsFieldErrors | null> {
  if (isMockMode) return saveMockPatient(await getMockPatientId(), { ...(await getMyRecord()), ...input }).errors;

  const response = await apiFetch("/patients/me", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: input.phone, address: input.address, emergency_phone: input.emergencyPhone }),
  });
  if (response.ok) return null;
  const { message, fieldErrors } = await readApiError(response);
  if (response.status !== 422) throw new Error(message);
  return toFormFieldErrors(fieldErrors, { phone: "phone", address: "address", emergency_phone: "emergencyPhone" } as const);
}

// Uploads or replaces the photo: staff for a patient, or "me", the signed-in patient.
// Returns the problem to show, or null when it worked.
export async function uploadPatientPhoto(owner: PatientOwner, photo: File): Promise<string | null> {
  if (isMockMode) {
    await saveMockPhoto(owner === "me" ? await getMockPatientId() : owner, photo);
    return null;
  }

  const formData = new FormData();
  formData.append("photo", photo);
  const response = await apiFetch(`/patients/${owner}/photo`, { method: "PUT", body: formData });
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

// Newest first, by the moment itself (the API's times carry different offsets, so not as text).
function sortNewestFirst(entries: HistoryEntry[]): HistoryEntry[] {
  return entries.sort((first, second) => Date.parse(second.timestamp) - Date.parse(first.timestamp));
}

const APPOINTMENT_STATUSES = { booked: "planned", completed: "done", cancelled: "cancelled" } as const;
const SESSION_STATUSES = { scheduled: "planned", completed: "done", missed: "missed", cancelled: "cancelled" } as const;
const OPERATION_STATUSES = { scheduled: "planned", completed: "done", cancelled: "cancelled" } as const;

function toVisitEntry(row: AppointmentRead, today: string): HistoryEntry {
  return {
    id: row.id,
    kind: "visit",
    timestamp: toUtc(row.scheduled_at),
    showsTime: true,
    title: `${row.type === "follow_up" ? "Follow-up" : "Consultation"} with ${formatDoctorName({ fullName: row.doctor_name })}`,
    status: APPOINTMENT_STATUSES[row.status],
    isOverdue: row.status === "booked" && getHospitalDate(row.scheduled_at) < today,
    outcome: row.outcome,
    facts: row.price_paid === null ? [] : [`Paid ${Number(row.price_paid).toLocaleString("en-GB")} EGP`],
    notes: row.notes,
    doctorId: row.doctor_id,
  };
}

// A decision is open while nothing is booked from it (bookedIds: the decisions of the patient's
// schedules and operations), and a dialysis one only until its last day.
function isOpenDecision(row: DoctorDecisionRead, bookedIds: Set<number>, today: string): boolean {
  return !bookedIds.has(row.id) && (row.end_date === null || row.end_date >= today);
}

function toDecisionEntry(row: DoctorDecisionRead, bookedIds: Set<number>, today: string): HistoryEntry {
  const isDialysis = row.decision_type === "dialysis";
  // The number is what reception asks for, to plan the dialysis sessions or book the operation.
  const facts = isDialysis
    ? [
        `Decision number ${row.id}`,
        row.duration_minutes !== null && `${formatDuration(row.duration_minutes)} each`,
        row.end_date !== null && `until ${formatDate(row.end_date)}`,
      ]
    : [`Decision number ${row.id}`];
  return {
    id: row.id,
    kind: "decision",
    timestamp: toUtc(row.created_at),
    showsTime: false,
    title: isDialysis
      ? `Dialysis ${row.sessions_per_week} times a week, decided by ${formatDoctorName({ fullName: row.doctor_name })}`
      : `Operation decided by ${formatDoctorName({ fullName: row.doctor_name })}: ${row.operation_name}`,
    status: bookedIds.has(row.id) ? "booked" : isOpenDecision(row, bookedIds, today) ? "open" : "added",
    isOverdue: false,
    outcome: null,
    facts: facts.filter((fact) => typeof fact === "string"),
    notes: row.notes,
    decisionType: row.decision_type,
  };
}

function toSessionEntry(row: DialysisSessionRead, today: string): HistoryEntry {
  const facts = [
    row.pre_weight_kg && row.post_weight_kg && `Weight ${Number(row.pre_weight_kg)} to ${Number(row.post_weight_kg)} kg`,
    row.pre_bp_systolic && row.post_bp_systolic &&
      `Blood pressure ${row.pre_bp_systolic}/${row.pre_bp_diastolic} to ${row.post_bp_systolic}/${row.post_bp_diastolic}`,
    row.fluid_removed_ml !== null && `Fluid removed ${row.fluid_removed_ml.toLocaleString("en-GB")} ml`,
  ];
  return {
    id: row.id,
    kind: "session",
    // Midday, so a session known only by its day stays on that day in every time zone.
    timestamp: toUtc(row.started_at ?? toTimestamp(row.session_date, "12:00")),
    showsTime: row.started_at !== null,
    title: `Dialysis session with ${formatDoctorName({ fullName: row.doctor_name })}`,
    status: SESSION_STATUSES[row.status],
    isOverdue: row.status === "scheduled" && row.session_date < today,
    outcome: null,
    facts: facts.filter((fact) => typeof fact === "string"),
    notes: row.notes,
  };
}

function toOperationEntry(row: OperationRead, today: string): HistoryEntry {
  return {
    id: row.id,
    kind: "operation",
    timestamp: toUtc(row.scheduled_at),
    showsTime: true,
    title: row.operation_name,
    status: OPERATION_STATUSES[row.status],
    isOverdue: row.status === "scheduled" && getHospitalDate(row.scheduled_at) < today,
    outcome: row.outcome,
    facts: row.team.map((member) => `${formatDoctorName({ fullName: member.doctor_name })}, ${member.team_role.toLowerCase()}`),
    notes: row.notes,
  };
}

function toFileEntry(file: PatientFile): HistoryEntry {
  return {
    id: file.id,
    kind: "file",
    timestamp: file.uploadedAt,
    showsTime: false,
    title: file.filename,
    status: "added",
    isOverdue: false,
    outcome: null,
    facts: [FILE_KIND_LABELS[file.kind]],
    notes: null,
  };
}

// The signed-in patient, in mock mode only (the API reads them from the session itself).
async function getMockPatientId(): Promise<number> {
  const user = await getMockUser();
  if (!user) throw new Error("Nobody is signed in");
  return user.id;
}

// The signed-in patient's own record: GET /patients/me. Their photo comes from /patients/me/photo.
export async function getMyRecord(): Promise<Patient> {
  if (isMockMode) {
    const patientId = await getMockPatientId();
    const patient = toMockPatient(patientId);
    if (!patient) throw new Error(`User ${patientId} has the patient role but no patient record`);
    return patient;
  }

  const response = await apiFetch("/patients/me");
  if (!response.ok) throw new Error((await readApiError(response)).message);
  return toPatient(await response.json());
}

// The signed-in patient's own files, newest first: GET /patients/me/files.
export async function getMyFiles(): Promise<PatientFile[]> {
  return getPatientFiles(isMockMode ? await getMockPatientId() : "me");
}

// A patient's history on the API, newest first: their visits, the doctors' decisions, dialysis
// sessions, operations (with the team) and files, from GET /patients/{id | me}/... .
async function fetchHistory(owner: PatientOwner): Promise<HistoryEntry[]> {
  const [visits, decisions, sessions, schedules, operations, files] = await Promise.all([
    fetchEveryPage<AppointmentRead>(`/patients/${owner}/appointments`),
    fetchEveryPage<DoctorDecisionRead>(`/patients/${owner}/decisions`),
    fetchEveryPage<DialysisSessionRead>(`/patients/${owner}/dialysis-sessions`),
    fetchEveryPage<{ decision_id: number }>(`/patients/${owner}/dialysis-schedules`),
    fetchEveryPage<OperationRead>(`/patients/${owner}/operations`),
    getPatientFiles(owner),
  ]);
  await io(); // "today" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());
  const bookedIds = new Set([...schedules, ...operations].map((row) => row.decision_id));
  // Sessions cancelled ahead of time (the schedule ended) never happened, so they are not history.
  const happened = sessions.filter((row) => row.status !== "cancelled" || row.session_date <= today);

  return sortNewestFirst([
    ...visits.map((row) => toVisitEntry(row, today)),
    ...decisions.map((row) => toDecisionEntry(row, bookedIds, today)),
    ...happened.map((row) => toSessionEntry(row, today)),
    ...operations.map((row) => toOperationEntry(row, today)),
    ...files.map(toFileEntry),
  ]);
}

// The signed-in patient's own history, newest first.
export async function getMyHistory(): Promise<HistoryEntry[]> {
  if (isMockMode) return getPatientHistory(await getMockPatientId());
  return fetchHistory("me");
}

// A patient's history for staff, newest first. The whole list; the profile decides what is coming up
// and what is past. Mock mode has no doctors' decisions.
export async function getPatientHistory(patientId: number): Promise<HistoryEntry[]> {
  if (!isMockMode) return fetchHistory(patientId);

  const today = getHospitalDate(new Date());
  const database = getMockDatabase();
  const doctorName = (doctorId: number) => `Dr. ${findUser(doctorId).full_name}`;
  const isBeforeToday = (timestamp: string) => getHospitalDate(timestamp) < today;
  const ownRows = <Row extends { patient_id: number }>(rows: Row[]) => rows.filter((row) => row.patient_id === patientId);

  const visits = ownRows(database.appointments).map((row): HistoryEntry => ({
    id: row.id,
    kind: "visit",
    timestamp: row.scheduled_at,
    showsTime: true,
    title: `${row.type === "follow_up" ? "Follow-up" : "Consultation"} with ${doctorName(row.doctor_id)}`,
    status: row.status === "booked" ? "planned" : row.status === "completed" ? "done" : "cancelled",
    isOverdue: row.status === "booked" && isBeforeToday(row.scheduled_at),
    outcome: row.outcome,
    facts: [],
    notes: row.notes,
    doctorId: row.doctor_id,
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
      showsTime: true,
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
      showsTime: true,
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
    showsTime: false,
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

// A patient's decisions of one kind that can still be planned, newest first: for reception to pick
// (a patient's id), or for the patient to choose their dialysis days ("me"). A decision that already
// has its schedule or operation (both carry decision_id), or a dialysis decision whose last day has
// passed, is left out. The API only: mock mode has no decisions (its forms type the treatment in).
export async function getOpenDecisions(owner: PatientOwner, type: DecisionType): Promise<Decision[]> {
  if (isMockMode) return [];

  const [rows, planned] = await Promise.all([
    fetchEveryPage<DoctorDecisionRead>(`/patients/${owner}/decisions`),
    fetchEveryPage<{ decision_id: number }>(`/patients/${owner}/${type === "dialysis" ? "dialysis-schedules" : "operations"}`),
  ]);
  const bookedIds = new Set(planned.map((row) => row.decision_id));
  await io();
  const today = getHospitalDate(new Date());
  return rows
    .filter((row) => row.decision_type === type && isOpenDecision(row, bookedIds, today))
    .map((row) => ({
      id: row.id,
      type: row.decision_type,
      doctorName: row.doctor_name,
      decidedAt: toUtc(row.created_at),
      sessionsPerWeek: row.sessions_per_week,
      durationMinutes: row.duration_minutes,
      endDate: row.end_date,
      operationName: row.operation_name,
      notes: row.notes,
    }))
    .sort((first, second) => second.decidedAt.localeCompare(first.decidedAt));
}
