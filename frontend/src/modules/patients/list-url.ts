import { parseId } from "@/lib/form-data";

// The patient list's URL carries its state: /patients?q=mariam&page=2&updated=1025
// Keeping it in one place lets every link and redirect return staff to where they were.

export type PatientListStatus = "created" | "updated" | "deleted";

type PatientsListUrlOptions = {
  query?: string; // the name or ID searched for
  page?: number;
  status?: PatientListStatus; // shows the "saved" / "deleted" message
  patientId?: number; // the record the status is about
};

export function getPatientsListUrl({ query, page = 1, status, patientId }: PatientsListUrlOptions = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  if (status && patientId !== undefined) params.set(status, String(patientId));

  const queryString = params.toString();
  return queryString ? `/patients?${queryString}` : "/patients";
}

// Reads a page number from the URL or a form. Anything that isn't a whole number from 1 up means page 1.
export function parsePage(value: unknown): number {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

// Reads the search text from the URL.
export function parseQuery(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, 150) : "";
}

export const parsePatientId = parseId; // e.g. from ?updated=1025

export function getPatientUrl(patientId: number): string {
  return `/patients/${patientId}`;
}

type EditPatientUrlOptions = {
  page?: number; // the list page it was opened from, so Save and Cancel go back there
  photoFailed?: boolean; // registered, but the photo upload failed: the edit page says so
  fromProfile?: boolean; // opened from the patient's profile, so Save and Cancel go back there instead
};

export function getEditPatientUrl(patientId: number, { page = 1, photoFailed = false, fromProfile = false }: EditPatientUrlOptions = {}) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (photoFailed) params.set("photo", "failed");
  if (fromProfile) params.set("from", "profile");

  const queryString = params.toString();
  return `/patients/${patientId}/edit${queryString ? `?${queryString}` : ""}`;
}
