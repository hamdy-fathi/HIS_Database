import { mockPatientStore } from "@/modules/patients/mock-data";
import type { Patient, PatientInput, PatientsPage } from "@/modules/patients/types";

export const PATIENTS_PER_PAGE = 15; // about one screen of rows

// Mock only: keeps the photo inside the record as a data URL so it survives a refresh.
// The FastAPI backend will store the file and return a real URL instead.
async function convertPhotoToDataUrl(photo: File): Promise<string> {
  const base64 = Buffer.from(await photo.arrayBuffer()).toString("base64");
  return `data:${photo.type};base64,${base64}`;
}

// A patient matches when the search text is part of their name or their ID.
function matchesSearch(patient: Patient, query: string): boolean {
  const search = query.toLowerCase();
  return patient.fullName.toLowerCase().includes(search) || String(patient.id).includes(search);
}

// Newest patients first. A page outside the valid range is moved to the nearest valid page.
export async function getPatients({ page, query = "" }: { page: number; query?: string }): Promise<PatientsPage> {
  const matchingPatients = mockPatientStore.patients
    .filter((patient) => !query || matchesSearch(patient, query))
    .sort((a, b) => b.id - a.id);

  const totalPages = Math.max(1, Math.ceil(matchingPatients.length / PATIENTS_PER_PAGE));
  const validPage = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const start = (validPage - 1) * PATIENTS_PER_PAGE;

  return {
    patients: matchingPatients.slice(start, start + PATIENTS_PER_PAGE).map((patient) => ({ ...patient })),
    page: validPage,
    totalPages,
    totalPatients: matchingPatients.length,
    firstIndex: start + 1,
  };
}

export async function getPatientById(patientId: number): Promise<Patient | null> {
  const patient = mockPatientStore.patients.find((p) => p.id === patientId);
  return patient ? { ...patient } : null;
}

export async function createPatient(input: PatientInput, photo: File | null): Promise<Patient> {
  const patient: Patient = {
    id: mockPatientStore.nextId++,
    ...input,
    photoUrl: photo ? await convertPhotoToDataUrl(photo) : null,
  };
  mockPatientStore.patients.push(patient);
  return { ...patient };
}

// A new photo replaces the current one. Without a new photo, removePhoto clears it;
// otherwise the current photo is kept.
export async function updatePatient(
  patientId: number,
  input: PatientInput,
  photo: File | null,
  removePhoto = false,
): Promise<Patient> {
  const patient = mockPatientStore.patients.find((p) => p.id === patientId);
  if (!patient) throw new Error(`Patient ${patientId} not found`);

  Object.assign(patient, input);
  if (photo) patient.photoUrl = await convertPhotoToDataUrl(photo);
  else if (removePhoto) patient.photoUrl = null;
  return { ...patient };
}

export async function deletePatient(patientId: number): Promise<void> {
  mockPatientStore.patients = mockPatientStore.patients.filter((p) => p.id !== patientId);
}
