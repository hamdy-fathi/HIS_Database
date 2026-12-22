import { keepErrors, readOptionalText, readText } from "@/lib/form-data";
import { DOCTOR_AGE } from "@/lib/person-validation";
import type { DoctorInput } from "@/modules/doctors/types";
import { readEmployeeDetails, type StaffFieldErrors } from "@/modules/staff/validation";

export type DoctorFieldErrors = StaffFieldErrors & Partial<Record<"specialty" | "bio" | "googleCalendarId" | "photo", string>>;

// Google calendar IDs look like an email address: name@gmail.com or …@group.calendar.google.com.
const CALENDAR_ID_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readDoctorDetails(formData: FormData): { values: DoctorInput; errors: DoctorFieldErrors } {
  const employee = readEmployeeDetails(formData, DOCTOR_AGE);
  const specialty = readText(formData, "specialty");
  const bio = readOptionalText(formData, "bio");
  const googleCalendarId = readOptionalText(formData, "googleCalendarId");
  const errors = keepErrors<"specialty" | "bio" | "googleCalendarId">({
    specialty: !specialty ? "Enter the specialty." : specialty.length > 100 ? "The specialty must be 100 characters or fewer." : undefined,
    bio: bio && bio.length > 1000 ? "The bio must be 1,000 characters or fewer." : undefined,
    googleCalendarId:
      googleCalendarId && !CALENDAR_ID_PATTERN.test(googleCalendarId)
        ? "A calendar ID looks like an email address. Copy it from the calendar's settings."
        : undefined,
  });
  return {
    values: { ...employee.values, specialty, bio, googleCalendarId },
    errors: { ...employee.errors, ...errors },
  };
}
