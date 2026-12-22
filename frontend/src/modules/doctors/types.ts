import type { Sex } from "@/lib/person-validation";

// A doctor as everyone may see them, visitors included: never their salary, national ID, birth
// date, phone or email.
export type Doctor = {
  id: number;
  fullName: string; // without the title: formatDoctorName() adds "Dr."
  sex: Sex;
  specialty: string;
  bio: string | null;
  isManager: boolean; // the head of the department
  photoUrl: string | null;
};

export type DoctorSummary = Pick<Doctor, "id" | "fullName" | "sex" | "specialty" | "photoUrl">;

// What the admin's add / edit form sends. Only the admin form ever reads this back.
export type DoctorInput = {
  fullName: string;
  nationalId: string;
  sex: Sex | "";
  dateOfBirth: string;
  phone: string;
  email: string;
  salary: string; // EGP a month, e.g. "25000.00"
  specialty: string;
  bio: string | null;
  googleCalendarId: string | null;
};

export function formatDoctorName(doctor: { fullName: string }): string {
  return `Dr. ${doctor.fullName}`;
}
