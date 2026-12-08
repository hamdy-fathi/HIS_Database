export type Sex = "male" | "female";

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

export type PatientsPage = {
  patients: Patient[];
  page: number;
  totalPages: number;
  totalPatients: number;
  firstIndex: number; // 1-based position of the first patient on this page, for "Showing 11–20 of 25"
};
