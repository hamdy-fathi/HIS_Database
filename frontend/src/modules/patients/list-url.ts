// The patient list's URL carries its state: /patients?q=mona&page=2&updated=1025
// Keeping it in one place lets every link and redirect return staff to where they were.

export type PatientListStatus = "created" | "updated" | "deleted";

type PatientsListUrlOptions = {
  page?: number;
  query?: string;
  status?: PatientListStatus; // shows the "saved" / "deleted" message
  patientId?: number; // the record the status is about
};

export function getPatientsListUrl({ page = 1, query = "", status, patientId }: PatientsListUrlOptions = {}) {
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

// Reads the search text from the URL or a form.
export function parseQuery(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}

// Reads a patient ID (e.g. from ?updated=1025). Returns null when there is none.
export function parsePatientId(value: unknown): number | null {
  const patientId = Number(value);
  return typeof value === "string" && Number.isInteger(patientId) && patientId > 0 ? patientId : null;
}

// The edit page remembers the list page and search it was opened from, so Save and Cancel go back there.
export function getEditPatientUrl(patientId: number, { page = 1, query = "" }: { page?: number; query?: string } = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));

  const queryString = params.toString();
  return `/patients/${patientId}/edit${queryString ? `?${queryString}` : ""}`;
}
