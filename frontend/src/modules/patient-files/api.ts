import { cache } from "react";
import { API_URL, apiFetch, fetchEveryPage, readApiError } from "@/lib/api-client";
import { toUtc } from "@/lib/dates";
import { findUser, getMockDatabase, getMockFileUrl, getNextId, storeMockFile } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import { getCurrentUser } from "@/modules/auth/api";
import type { FileKind, PatientFile } from "@/modules/patient-files/types";
import type { PatientOwner } from "@/modules/patients/types";

// On the API: a patient's files (staff: GET /patients/{id}/files; the patient: /patients/me/files),
// staff uploads (POST /patients/{id}/files) and deleting one (DELETE /patients/{id}/files/{file_id}).

// The API's file (PatientFileRead in backend/app/schemas/patient_history.py).
type PatientFileRead = {
  id: number;
  file_kind: FileKind;
  original_filename: string;
  mime_type: string;
  uploaded_at: string;
  uploaded_by_name: string | null; // null: that employee's account was deleted
};

// Newest first. Each file downloads from the API with the login cookie (the browser sends it to the
// API's host). cache(): the history and the file list on the same page share the requests.
// Mock mode reads a patient by their id; "me" is resolved before (patients/api.ts).
export const getPatientFiles = cache(async (owner: PatientOwner): Promise<PatientFile[]> => {
  if (isMockMode) {
    return getMockDatabase()
      .patient_files.filter((row) => row.patient_id === owner)
      .sort((first, second) => second.uploaded_at.localeCompare(first.uploaded_at))
      .map((row) => ({
        id: row.id,
        kind: row.file_kind,
        filename: row.original_filename,
        mimeType: row.mime_type,
        uploadedAt: row.uploaded_at,
        uploadedByName: row.uploaded_by_id ? findUser(row.uploaded_by_id).full_name : null,
        url: getMockFileUrl(row.file_path)!,
      }));
  }

  const files = await fetchEveryPage<PatientFileRead>(`/patients/${owner}/files`);
  return files
    .map((file) => ({
      id: file.id,
      kind: file.file_kind,
      filename: file.original_filename,
      mimeType: file.mime_type,
      uploadedAt: toUtc(file.uploaded_at),
      uploadedByName: file.uploaded_by_name,
      url: `${API_URL}/patients/${owner}/files/${file.id}`,
    }))
    .sort((first, second) => second.uploadedAt.localeCompare(first.uploadedAt));
});

// Returns the problem to show (the API's 413 too large, 415 wrong type, 404 no such patient), or
// null when it worked.
export async function uploadPatientFile(patientId: number, file: File, kind: FileKind): Promise<string | null> {
  if (isMockMode) {
    const uploader = await getCurrentUser();
    const database = getMockDatabase();
    database.patient_files.push({
      id: getNextId(database.patient_files),
      patient_id: patientId,
      uploaded_by_id: uploader?.id ?? null,
      file_path: await storeMockFile(file),
      file_kind: kind,
      original_filename: file.name.slice(0, 255),
      mime_type: file.type,
      uploaded_at: new Date().toISOString(),
    });
    return null;
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("file_kind", kind);
  const response = await apiFetch(`/patients/${patientId}/files`, { method: "POST", body: formData });
  if (response.ok) return null;
  return (await readApiError(response)).message;
}

// A file that is already gone counts as deleted.
export async function deletePatientFile(patientId: number, fileId: number): Promise<void> {
  if (!isMockMode) {
    const response = await apiFetch(`/patients/${patientId}/files/${fileId}`, { method: "DELETE" });
    if (!response.ok && response.status !== 404) throw new Error((await readApiError(response)).message);
    return;
  }
  const database = getMockDatabase();
  const file = database.patient_files.find((row) => row.id === fileId && row.patient_id === patientId);
  if (!file) return;
  database.patient_files = database.patient_files.filter((row) => row !== file);
  database.stored_files.delete(file.file_path);
}
