import { addMinutesToTime, isRealTime } from "@/lib/dates";
import { keepErrors, readOptionalText, readText } from "@/lib/form-data";
import { DOCTOR_AGE, validatePhone } from "@/lib/person-validation";
import { DAYS_OF_WEEK, type DoctorInput, type OwnProfileInput, type WeeklyHoursInput } from "@/modules/doctors/types";
import { readEmployeeDetails, type StaffFieldErrors } from "@/modules/staff/validation";

export type DoctorFieldErrors = StaffFieldErrors & Partial<Record<"specialty" | "bio" | "photo", string>>;
export type OwnProfileFieldErrors = Partial<Record<"phone" | "bio" | "photo", string>>;
export type HoursField = keyof WeeklyHoursInput;
export type HoursFieldErrors = Partial<Record<HoursField, string>>;

// The API's limits (backend/app/schemas/employee.py, calendar.py, availability.py).
export const BIO_MAX_LENGTH = 2000;
export const CALENDAR_ID_MAX_LENGTH = 255;
export const SLOT_MINUTES = 30; // a visit's length: hours start and end on these marks
const CALENDAR_ID_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // looks like an email address

// Every half hour of the day, "00:00" to "23:30": the only times the API accepts for hours.
export const SLOT_MARKS = Array.from({ length: (24 * 60) / SLOT_MINUTES }, (_, index) => addMinutesToTime("00:00", index * SLOT_MINUTES));

function validateBio(bio: string | null): string | undefined {
  if (bio && bio.length > BIO_MAX_LENGTH) return `The bio must be ${BIO_MAX_LENGTH.toLocaleString("en-GB")} characters or fewer.`;
}

export function readDoctorDetails(formData: FormData): { values: DoctorInput; errors: DoctorFieldErrors } {
  const employee = readEmployeeDetails(formData, DOCTOR_AGE);
  const specialty = readText(formData, "specialty");
  const bio = readOptionalText(formData, "bio");
  const errors = keepErrors<"specialty" | "bio">({
    specialty:
      specialty.length < 2 ? "Enter the specialty (at least 2 characters)." : specialty.length > 100 ? "The specialty must be 100 characters or fewer." : undefined,
    bio: validateBio(bio),
  });
  return {
    values: { ...employee.values, specialty, bio },
    errors: { ...employee.errors, ...errors },
  };
}

export function readOwnProfile(formData: FormData): { values: OwnProfileInput; errors: OwnProfileFieldErrors } {
  const values: OwnProfileInput = { phone: readText(formData, "phone"), bio: readOptionalText(formData, "bio") };
  const errors = keepErrors<"phone" | "bio">({ phone: validatePhone(values.phone, true), bio: validateBio(values.bio) });
  return { values, errors };
}

function validateSlotMark(time: string, label: string): string | undefined {
  if (!isRealTime(time)) return `Choose the ${label} time.`;
  if (Number(time.slice(3, 5)) % SLOT_MINUTES !== 0) return `The ${label} time must be on the hour or the half hour.`;
}

export function readWeeklyHours(formData: FormData): { values: WeeklyHoursInput; errors: HoursFieldErrors } {
  const values: WeeklyHoursInput = {
    dayOfWeek: readText(formData, "dayOfWeek") as WeeklyHoursInput["dayOfWeek"],
    startTime: readText(formData, "startTime"),
    endTime: readText(formData, "endTime"),
  };
  const startError = validateSlotMark(values.startTime, "start");
  const errors = keepErrors<HoursField>({
    dayOfWeek: DAYS_OF_WEEK.includes(values.dayOfWeek) ? undefined : "Choose the day.",
    startTime: startError,
    endTime:
      validateSlotMark(values.endTime, "end") ??
      (!startError && values.endTime <= values.startTime ? "The end time must be after the start time." : undefined),
  });
  return { values, errors };
}

export function validateCalendarId(calendarId: string): string | undefined {
  if (!calendarId) return "Paste the calendar ID.";
  if (calendarId.length > CALENDAR_ID_MAX_LENGTH || !CALENDAR_ID_PATTERN.test(calendarId)) {
    return "A calendar ID looks like an email address, e.g. name@gmail.com or …@group.calendar.google.com.";
  }
}
