import type { Sex } from "@/lib/person-validation";
import type { DecisionType } from "@/modules/appointments/types";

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

// What a patient may change about themselves: how to reach them. The rest is reception's.
export type OwnDetailsInput = Pick<PatientInput, "phone" | "address" | "emergencyPhone">;

// A patient as other modules show them: who they are, without their details.
// (A visit from the API carries only the patient's ID and name.)
export type PatientSummary = Pick<Patient, "id" | "fullName">;

// A patient found by the picker's search, which has their photo too.
// A patient as a drawn or pictured row: the treatment room picks the figure by sex.
export type PatientCard = Pick<Patient, "id" | "fullName" | "sex" | "photoUrl">;

export type PatientWithPhoto = Pick<Patient, "id" | "fullName" | "photoUrl">;

// Whose record: a patient's id (staff), or "me", the signed-in patient (GET /patients/me/...).
export type PatientOwner = number | "me";

export type HistoryKind = "visit" | "decision" | "session" | "operation" | "file";

// One line of a patient's dated history: a visit, a doctor's decision, a dialysis session, an operation or a file.
export type HistoryEntry = {
  id: number;
  kind: HistoryKind;
  timestamp: string; // when it happened, or will happen
  showsTime: boolean; // false when only the day is known (a session not started yet) or the time means nothing (a file)
  title: string; // e.g. "Follow-up visit with Dr. Hala Nassar"
  // A decision is "open" until its treatment is booked, then "booked"; "added": a file, or a dialysis
  // decision whose last day passed with nothing booked.
  status: "planned" | "done" | "missed" | "cancelled" | "open" | "booked" | "added";
  isOverdue: boolean; // planned for an earlier day, but nothing recorded yet
  outcome: string | null; // what came of it
  facts: string[]; // short measured details, e.g. "Fluid removed 2,400 ml"
  notes: string | null;
  doctorId?: number; // a visit's doctor: a doctor opens only their own visits
  decisionType?: DecisionType; // a decision's: it opens the form that books its treatment
};

export type PatientsPage = {
  patients: Patient[];
  page: number;
  totalPages: number;
  totalPatients: number;
  firstIndex: number; // 1-based position of the first patient on this page, for "Showing 11–20 of 25"
};
