import type { Sex } from "@/lib/person-validation";

// A doctor as everyone may see them, visitors included (GET /doctors): never their salary,
// national ID, birth date, phone or email.
export type Doctor = {
  id: number;
  fullName: string; // without the title: formatDoctorName() adds "Dr."
  specialty: string;
  bio: string | null;
  photoUrl: string | null;
};

export type DoctorSummary = Pick<Doctor, "id" | "fullName">;

// A doctor with their picture and specialty, for lists that show more than the name.
export type DoctorCard = Pick<Doctor, "id" | "fullName" | "specialty" | "photoUrl">;

// What the admin's add / edit form sends (POST and PUT /doctors). Only the admin form reads it back.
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
};

// The full record (GET /doctors/me, GET /doctors/{id}/record): for the admin, and for the doctor
// about themselves.
export type DoctorRecord = Doctor & Omit<DoctorInput, "sex"> & { sex: Sex };

// What a doctor may change in their own profile (PUT /doctors/me). The rest is the admin's.
export type OwnProfileInput = { phone: string; bio: string | null };

// Whose hours, calendar or photo: a doctor's ID (the admin), or "me" (the signed-in doctor).
// Both are under /doctors/{owner}/... on the API.
export type DoctorOwner = number | "me";

// The Google calendar a doctor's visits are copied into (GET /doctors/{owner}/calendar).
export type DoctorCalendar = {
  calendarId: string | null; // null until one is saved
  syncEnabled: boolean; // false when the server has no Google key: nothing goes to Google
  shareWith: string | null; // the robot's email to share the calendar with; null when sync is off
};

export const DAYS_OF_WEEK = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

// One window of a doctor's weekly clinic hours, in hospital time ("09:00").
export type WeeklyHours = {
  id: number;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
};

export type WeeklyHoursInput = Omit<WeeklyHours, "id">;

export function formatDoctorName(doctor: { fullName: string }): string {
  return `Dr. ${doctor.fullName}`;
}
