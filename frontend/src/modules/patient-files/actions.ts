"use server";

import { revalidatePath } from "next/cache";
import type { ConfirmState } from "@/components/ui/ConfirmButton";
import { readFile, readText } from "@/lib/form-data";
import { requireAccess } from "@/modules/auth/api";
import { deletePatientFile, uploadPatientFile } from "@/modules/patient-files/api";
import { isFileKind, validatePatientFile, type FileFieldErrors } from "@/modules/patient-files/validation";
import { getPatientById } from "@/modules/patients/api";

export type UploadState = {
  errors: FileFieldErrors;
  uploaded: { count: number; filename: string } | null; // count: a new number empties the form
};

// Both actions leave people where they are on the profile, so there is no redirect: the list
// refreshes, and the form or the dialog says what happened.

export async function uploadPatientFileAction(patientId: number, state: UploadState, formData: FormData): Promise<UploadState> {
  await requireAccess("uploadPatientFiles");

  const file = readFile(formData, "file");
  const kind = readText(formData, "kind");
  const fileError = validatePatientFile(file);
  if (!file || fileError || !isFileKind(kind)) {
    return { ...state, errors: { file: fileError, kind: isFileKind(kind) ? undefined : "Choose what kind of file it is." } };
  }
  if (!(await getPatientById(patientId))) return { ...state, errors: { file: "This patient is no longer on file." } };

  const problem = await uploadPatientFile(patientId, file, kind);
  if (problem) return { ...state, errors: { file: problem } };
  revalidatePath("/", "layout");
  return { errors: {}, uploaded: { count: (state.uploaded?.count ?? 0) + 1, filename: file.name } };
}

export async function deletePatientFileAction(patientId: number, fileId: number): Promise<ConfirmState> {
  await requireAccess("deletePatientFiles");
  await deletePatientFile(patientId, fileId);
  revalidatePath("/", "layout");
  return { error: null };
}
