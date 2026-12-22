export const FILE_KINDS = ["scan", "report", "referral", "other"] as const;
export type FileKind = (typeof FILE_KINDS)[number];

export const FILE_KIND_LABELS: Record<FileKind, string> = {
  scan: "Scan",
  report: "Report",
  referral: "Referral",
  other: "Other",
};

export type PatientFile = {
  id: number;
  kind: FileKind;
  filename: string; // as it was named on the uploader's computer
  mimeType: string;
  uploadedAt: string; // timestamp
  uploadedByName: string | null;
  url: string; // opens only for staff and for the patient the file belongs to
};
