import type { PatientInput } from "@/modules/patients/types";
import { checkPatientField, type PatientDetailField } from "@/modules/patients/validation";

// A patient record has eight details, drawn as the eight parts of a kidney (RecordKidney.tsx),
// in this order round the kidney. The first five are required by the API, the last three optional.
export const RECORD_PARTS: { field: PatientDetailField; label: string; shortLabel: string }[] = [
  { field: "fullName", label: "Full name", shortLabel: "Name" },
  { field: "nationalId", label: "National ID", shortLabel: "National ID" },
  { field: "sex", label: "Sex", shortLabel: "Sex" },
  { field: "dateOfBirth", label: "Date of birth", shortLabel: "Birth date" },
  { field: "phone", label: "Phone", shortLabel: "Phone" },
  { field: "address", label: "Address", shortLabel: "Address" },
  { field: "emergencyPhone", label: "Emergency phone", shortLabel: "Emergency" },
  { field: "bloodType", label: "Blood type", shortLabel: "Blood type" },
];

export type RecordCompleteness = {
  recorded: boolean[]; // one per part, in RECORD_PARTS order
  count: number; // how many are recorded, 0–8
  missing: string[]; // labels of the missing details, lower case, e.g. ["address", "blood type"]
};

// The one place that decides which details a record has. Used by the list's Record column, the
// record board and the landing chart. A saved record was checked by the API, so a filled detail
// counts. While a form is typed ({ validate: true }) a detail counts only once it is also valid,
// so the kidney fills as fields become correct.
export function getRecordCompleteness(values: PatientInput, { validate = false } = {}): RecordCompleteness {
  const recorded = RECORD_PARTS.map(
    ({ field }) => Boolean(values[field]) && !(validate && checkPatientField(field, values)),
  );
  return {
    recorded,
    count: recorded.filter(Boolean).length,
    missing: RECORD_PARTS.filter((_, index) => !recorded[index]).map((part) => part.label.toLowerCase()),
  };
}
