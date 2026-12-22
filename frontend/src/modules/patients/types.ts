import type { Sex } from "@/lib/person-validation";

export type { Sex };

export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodType = (typeof BLOOD_TYPES)[number];

export type Patient = {
  id: number;
  fullName: string;
  nationalId: string; // 14 digits
  sex: Sex;
  dateOfBirth: string; // ISO date, e.g. "1999-05-17"
  phone: string;
  address: string | null;
  emergencyPhone: string | null;
  bloodType: BloodType | null;
  photoUrl: string | null; // full URL on the API, or null when there is no photo
};

// What the register / edit form sends. The ID and photo are handled separately.
// sex is "" until it is chosen; the form is not sent to the API before that.
export type PatientInput = Omit<Patient, "id" | "photoUrl" | "sex"> & { sex: Sex | "" };

// A patient as other modules show them: who they are, without their details.
export type PatientSummary = Pick<Patient, "id" | "fullName" | "sex" | "photoUrl">;

export type HistoryKind = "visit" | "session" | "operation" | "file";

// One line of a patient's dated history: a visit, dialysis session, operation or file.
export type HistoryEntry = {
  id: number;
  kind: HistoryKind;
  timestamp: string; // when it happened, or will happen
  title: string; // e.g. "Follow-up visit with Dr. Hala Nassar"
  status: "planned" | "done" | "missed" | "cancelled" | "added"; // "added" is for files
  isOverdue: boolean; // planned for an earlier day, but nothing recorded yet
  outcome: string | null; // what came of it
  facts: string[]; // short measured details, e.g. "Fluid removed 2,400 ml"
  notes: string | null;
};

export type PatientsPage = {
  patients: Patient[];
  page: number;
  totalPages: number;
  totalPatients: number;
  firstIndex: number; // 1-based position of the first patient on this page, for "Showing 11–20 of 25"
};
