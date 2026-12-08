export type Patient = {
  id: number;
  fullName: string;
  dateOfBirth: string; // ISO date, e.g. "1999-05-17"
  phone: string;
  email: string | null;
  photoUrl: string | null;
};

// What the register / edit form sends. The ID and photo are handled separately.
export type PatientInput = Omit<Patient, "id" | "photoUrl">;

export type PatientsPage = {
  patients: Patient[];
  page: number;
  totalPages: number;
  totalPatients: number; // matching the search, if there is one
  firstIndex: number; // 1-based position of the first patient on this page, for "Showing 11–20 of 25"
};
