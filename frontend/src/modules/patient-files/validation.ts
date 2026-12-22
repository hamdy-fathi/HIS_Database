import { FILE_KINDS, type FileKind } from "@/modules/patient-files/types";

export const ALLOWED_FILE_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB, the API's limit (max_upload_bytes), the same as photos

export type FileFieldErrors = { file?: string; kind?: string };

// Checked in the browser when a file is chosen, and again on the server.
export function validatePatientFile(file: File | null): string | undefined {
  if (!file) return "Choose a file.";
  if (!ALLOWED_FILE_TYPES.includes(file.type)) return "The file must be a PDF or a JPEG, PNG or WebP image.";
  if (file.size > MAX_FILE_BYTES) return "The file must be 10 MB or smaller.";
}

export function isFileKind(value: string): value is FileKind {
  return FILE_KINDS.includes(value as FileKind);
}
