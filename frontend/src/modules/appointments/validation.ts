import { addDays, isRealIsoDate } from "@/lib/dates";
import { keepErrors, parseId, readOptionalText, readText } from "@/lib/form-data";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import type { DecisionInput, DecisionType } from "@/modules/appointments/types";

// The same limits as the API's schemas (backend/app/schemas/appointment.py and decision.py).
const MAX_NOTES = 2000;
const MAX_OUTCOME = 5000;
const MAX_PRICE = 99_999_999.99; // NUMERIC(10, 2)
const MINUTES_PER_DAY = 24 * 60;
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

// The time is picked from the doctor's free times, so it is never typed: it only has to be there.
function checkScheduledAt(value: string): string | undefined {
  return value && !Number.isNaN(Date.parse(value)) ? undefined : "Choose one of the free times.";
}

function checkNotes(value: string): string | undefined {
  return value.length > MAX_NOTES ? `Keep the notes under ${MAX_NOTES} characters.` : undefined;
}

export type BookingField = "patientId" | "doctorId" | "scheduledAt" | "notes";
export type BookingErrors = Partial<Record<BookingField, string>>;

// Reception's booking form. A patient booking for themselves sends no patient (withPatient: false).
export function readBookingForm(formData: FormData, withPatient: boolean) {
  const patientId = parseId(readText(formData, "patientId"));
  const doctorId = parseId(readText(formData, "doctorId"));
  const scheduledAt = readText(formData, "scheduledAt");
  const errors: BookingErrors = keepErrors<BookingField>({
    patientId: withPatient && !patientId ? "Choose the patient." : undefined,
    doctorId: doctorId ? undefined : "Choose the doctor.",
    scheduledAt: checkScheduledAt(scheduledAt),
    notes: checkNotes(readText(formData, "notes")),
  });
  return {
    errors,
    input: { patientId: withPatient ? patientId : null, doctorId: doctorId ?? 0, scheduledAt, notes: readOptionalText(formData, "notes") },
  };
}

export type VisitTimeField = "scheduledAt" | "notes";
export type VisitTimeErrors = Partial<Record<VisitTimeField, string>>;

// A new time for a visit (reschedule), or for its follow-up with notes.
export function readVisitTimeForm(formData: FormData) {
  const scheduledAt = readText(formData, "scheduledAt");
  const errors: VisitTimeErrors = keepErrors<VisitTimeField>({
    scheduledAt: checkScheduledAt(scheduledAt),
    notes: checkNotes(readText(formData, "notes")),
  });
  return { errors, input: { scheduledAt, notes: readOptionalText(formData, "notes") } };
}

export type CompletionField = "outcome" | "pricePaid" | "notes";
export type CompletionErrors = Partial<Record<CompletionField, string>>;
export type CompletionValues = Record<CompletionField, string>;

export function readCompletionForm(formData: FormData) {
  const values: CompletionValues = {
    outcome: readText(formData, "outcome"),
    pricePaid: readText(formData, "pricePaid"),
    notes: readText(formData, "notes"),
  };
  const errors: CompletionErrors = keepErrors<CompletionField>({
    outcome: !values.outcome
      ? "Write the outcome before completing the visit."
      : values.outcome.length > MAX_OUTCOME
        ? `Keep the outcome under ${MAX_OUTCOME} characters.`
        : undefined,
    pricePaid:
      values.pricePaid && (!PRICE_PATTERN.test(values.pricePaid) || Number(values.pricePaid) > MAX_PRICE)
        ? "Enter the amount in pounds, e.g. 350 or 350.50."
        : undefined,
    notes: checkNotes(values.notes),
  });
  return {
    values,
    errors,
    input: { outcome: values.outcome, pricePaid: values.pricePaid || null, notes: values.notes || null },
  };
}

export type DecisionField = "decisionType" | "sessionsPerWeek" | "durationMinutes" | "endDate" | "operationName" | "notes";
export type DecisionErrors = Partial<Record<DecisionField, string>>;
export type DecisionValues = Record<DecisionField, string>;

// today: the hospital's date. The last day of dialysis must come after it, at most a year ahead.
export function readDecisionForm(formData: FormData, today: string) {
  const values: DecisionValues = {
    decisionType: readText(formData, "decisionType"),
    sessionsPerWeek: readText(formData, "sessionsPerWeek"),
    durationMinutes: readText(formData, "durationMinutes"),
    endDate: readText(formData, "endDate"),
    operationName: readText(formData, "operationName"),
    notes: readText(formData, "notes"),
  };
  const type = values.decisionType as DecisionType;
  const sessions = Number(values.sessionsPerWeek);
  const minutes = Number(values.durationMinutes);
  const isDialysis = type === "dialysis";
  const isOperation = type === "operation";
  const errors: DecisionErrors = keepErrors<DecisionField>({
    decisionType: isDialysis || isOperation ? undefined : "Choose dialysis or an operation.",
    sessionsPerWeek: isDialysis && !(Number.isInteger(sessions) && sessions >= 1 && sessions <= 7) ? "Choose 1 to 7 sessions a week." : undefined,
    durationMinutes:
      isDialysis && !(Number.isInteger(minutes) && minutes > 0 && minutes <= MINUTES_PER_DAY)
        ? "Enter the minutes of one session, e.g. 240."
        : undefined,
    endDate: !isDialysis
      ? undefined
      : !isRealIsoDate(values.endDate)
        ? "Choose the last day of dialysis."
        : values.endDate < addDays(today, 1)
          ? "Choose a day after today."
          : values.endDate > addDays(today, MAX_BOOKING_DAYS_AHEAD)
            ? `Choose a day at most ${MAX_BOOKING_DAYS_AHEAD} days from today.`
            : undefined,
    operationName:
      isOperation && (values.operationName.length < 2 || values.operationName.length > 150)
        ? "Name the operation (2 to 150 characters)."
        : undefined,
    notes: checkNotes(values.notes),
  });
  const notes = values.notes || null;
  const input: DecisionInput = isDialysis
    ? { decisionType: "dialysis", sessionsPerWeek: sessions, durationMinutes: minutes, endDate: values.endDate, notes }
    : { decisionType: "operation", operationName: values.operationName, notes };
  return { values, errors, input };
}
