import { findUser, getMockDatabase, getMockFileUrl, getNextId, storeMockFile } from "@/mocks/database";
import { getCurrentUser } from "@/modules/auth/api";
import type { FileKind, PatientFile } from "@/modules/patient-files/types";

// Newest first. Mock mode only: the API lets staff neither list nor upload files (a patient lists
// their own with getMyFiles in the patients module).
export async function getPatientFiles(patientId: number): Promise<PatientFile[]> {
  return getMockDatabase()
    .patient_files.filter((row) => row.patient_id === patientId)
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

// Mock mode only.
export async function uploadPatientFile(patientId: number, file: File, kind: FileKind): Promise<void> {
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
}

// A file that is already gone counts as deleted. Mock mode only.
export async function deletePatientFile(patientId: number, fileId: number): Promise<void> {
  const database = getMockDatabase();
  const file = database.patient_files.find((row) => row.id === fileId && row.patient_id === patientId);
  if (!file) return;
  database.patient_files = database.patient_files.filter((row) => row !== file);
  database.stored_files.delete(file.file_path);
}
