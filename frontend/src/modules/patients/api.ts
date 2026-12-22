import { cache } from "react";
import { API_URL, apiFetch, readApiError } from "@/lib/api-client";
import type { BloodType, Patient, PatientInput, PatientsPage, Sex } from "@/modules/patients/types";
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

// Newest patients first. A page after the last one is moved to the last page.
export async function getPatients({ page }: { page: number }): Promise<PatientsPage> {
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
  const response = await apiFetch(`/patients/${patientId}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error((await readApiError(response)).message);
  return toPatient(await response.json());
}

export async function createPatient(input: PatientInput): Promise<PatientSaveResult> {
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
  const formData = new FormData();
  formData.append("photo", photo);
  const response = await apiFetch(`/patients/${patientId}/photo`, { method: "PUT", body: formData });
  if (response.ok) return null;
  return (await readApiError(response)).message;
}

// A patient that is already gone (404) counts as deleted.
export async function deletePatient(patientId: number): Promise<void> {
  const response = await apiFetch(`/patients/${patientId}`, { method: "DELETE" });
  if (!response.ok && response.status !== 404) throw new Error((await readApiError(response)).message);
}
