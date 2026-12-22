import { addMinutes, getHospitalDate, isRealIsoDate, isRealTime, toTimestamp } from "@/lib/dates";
import { keepErrors, parseId, readOptionalText, readText } from "@/lib/form-data";
import type { AppointmentInput, AppointmentType } from "@/modules/appointments/types";

export const VISIT_LENGTHS = [15, 30, 45, 60]; // minutes
const MAX_TEXT = 2000;

// The booking form's fields as they were typed: date, time and length become two timestamps.
export type BookingValues = {
  patientId: string;
  doctorId: string;
  type: AppointmentType;
  date: string;
  time: string;
  minutes: string;
  notes: string;
};
export type BookingFieldErrors = Partial<Record<keyof BookingValues, string>>;
export type VisitTimeValues = Pick<BookingValues, "date" | "time" | "minutes">;

export function readVisitTime(formData: FormData): {
  values: VisitTimeValues;
  errors: BookingFieldErrors;
  scheduledAt: string;
  endsAt: string;
} {
  const values = { date: readText(formData, "date"), time: readText(formData, "time"), minutes: readText(formData, "minutes") };
  const errors = keepErrors<keyof VisitTimeValues>({
    date: !values.date
      ? "Choose a date."
      : !isRealIsoDate(values.date)
        ? "Enter a real date."
        : values.date < getHospitalDate(new Date())
          ? "Choose today or a later date."
          : undefined,
    time: isRealTime(values.time) ? undefined : "Choose a time.",
    minutes: VISIT_LENGTHS.includes(Number(values.minutes)) ? undefined : "Choose how long the visit takes.",
  });
  const isValid = Object.keys(errors).length === 0;
  const scheduledAt = isValid ? toTimestamp(values.date, values.time) : "";
  return { values, errors, scheduledAt, endsAt: isValid ? addMinutes(scheduledAt, Number(values.minutes)) : "" };
}

// followUpOfId comes from the page, not the form: a follow-up always belongs to its original visit.
export function readBookingForm(
  formData: FormData,
  followUpOfId: number | null,
): { values: BookingValues; errors: BookingFieldErrors; input: AppointmentInput } {
  const time = readVisitTime(formData);
  const type: AppointmentType = followUpOfId || formData.get("type") === "follow_up" ? "follow_up" : "consultation";
  const values: BookingValues = {
    ...time.values,
    patientId: readText(formData, "patientId"),
    doctorId: readText(formData, "doctorId"),
    type,
    notes: readText(formData, "notes"),
  };
  const patientId = parseId(values.patientId);
  const doctorId = parseId(values.doctorId);
  const errors = keepErrors<keyof BookingValues>({
    patientId: patientId ? undefined : "Choose the patient.",
    doctorId: doctorId ? undefined : "Choose the doctor.",
    ...time.errors,
    notes: values.notes.length > MAX_TEXT ? `Keep the notes under ${MAX_TEXT} characters.` : undefined,
  });
  return {
    values,
    errors,
    input: {
      patientId: patientId ?? 0,
      doctorId: doctorId ?? 0,
      scheduledAt: time.scheduledAt,
      endsAt: time.endsAt,
      type,
      notes: readOptionalText(formData, "notes"),
      followUpOfId,
    },
  };
}

// What a patient sends when booking for themselves. There is no patient, kind or length in it: those
// come from the session and the rules, so a changed form can't set them.
export type OwnVisitValues = { doctorId: string; date: string; time: string; notes: string };
export type OwnVisitErrors = Partial<Record<keyof OwnVisitValues, string>>;

export function readOwnVisitForm(formData: FormData): { values: OwnVisitValues; errors: OwnVisitErrors } {
  const values = {
    doctorId: readText(formData, "doctorId"),
    date: readText(formData, "date"),
    time: readText(formData, "time"),
    notes: readText(formData, "notes"),
  };
  const errors = keepErrors<keyof OwnVisitValues>({
    doctorId: parseId(values.doctorId) ? undefined : "Choose a doctor.",
    date: isRealIsoDate(values.date) ? undefined : "Choose a day.",
    time: isRealTime(values.time) ? undefined : "Choose a time.",
    notes: values.notes.length > MAX_TEXT ? `Keep it under ${MAX_TEXT} characters.` : undefined,
  });
  return { values, errors };
}

export function validateOutcome(outcome: string): string | undefined {
  if (!outcome) return "Write the outcome before completing the visit.";
  if (outcome.length > MAX_TEXT) return `Keep the outcome under ${MAX_TEXT} characters.`;
}
