import { addDays, addMinutesToTime, getHospitalDate, getWeekdayName, isRealIsoDate, isRealTime, toTimestamp } from "@/lib/dates";
import { keepErrors, parseId, readOptionalText, readText } from "@/lib/form-data";
import {
  DAYS_OF_WEEK,
  SESSION_STATUSES,
  type DayOfWeek,
  type DecisionScheduleInput,
  type ScheduleDaysInput,
  type ScheduleInput,
  type SessionInput,
  type SessionReadings,
  type SessionStatus,
} from "@/modules/dialysis/types";

export type ScheduleField = "patientId" | "doctorId" | "days" | "startTime" | "durationMinutes" | "startDate" | "endDate";
export type ScheduleFieldErrors = Partial<Record<ScheduleField, string>>;

export const SESSION_LENGTHS = [180, 210, 240, 270, 300]; // minutes
// 06:00 to 19:00, on the hour and the half hour, the only marks the API takes.
export const SESSION_START_TIMES = Array.from({ length: 27 }, (_, index) => addMinutesToTime("06:00", index * 30));

// The checked weekdays, Saturday first.
function readDays(formData: FormData): DayOfWeek[] {
  const days = formData.getAll("days").map(String);
  return DAYS_OF_WEEK.filter((day: DayOfWeek) => days.includes(day));
}

function checkStartDate(startDate: string): string | undefined {
  if (!isRealIsoDate(startDate)) return "Choose the first day.";
  if (startDate < getHospitalDate(new Date())) return "Choose today or a later date.";
}

export function readScheduleForm(formData: FormData): { input: ScheduleInput; errors: ScheduleFieldErrors } {
  const startDate = readText(formData, "startDate");
  const endDate = readOptionalText(formData, "endDate");
  const input: ScheduleInput = {
    patientId: parseId(readText(formData, "patientId")) ?? 0,
    doctorId: parseId(readText(formData, "doctorId")) ?? 0,
    days: readDays(formData),
    startTime: readText(formData, "startTime"),
    durationMinutes: Number(readText(formData, "durationMinutes")),
    startDate,
    endDate,
  };
  const errors = keepErrors<ScheduleField>({
    patientId: input.patientId ? undefined : "Choose the patient.",
    days: input.days.length > 0 ? undefined : "Choose at least one day.",
    startTime: isRealTime(input.startTime) ? undefined : "Choose when the session starts.",
    durationMinutes: SESSION_LENGTHS.includes(input.durationMinutes) ? undefined : "Choose how long a session takes.",
    doctorId: input.doctorId ? undefined : "Choose the supervising doctor.",
    startDate: checkStartDate(startDate),
    endDate: endDate && (!isRealIsoDate(endDate) || endDate < startDate) ? "The end date must be on or after the start date." : undefined,
  });
  return { input, errors };
}

export type DecisionScheduleField = "patientId" | "decisionId" | ScheduleDaysField;
export type DecisionScheduleFieldErrors = Partial<Record<DecisionScheduleField, string>>;

export type ScheduleDaysField = "days" | "startTime" | "startDate";
export type ScheduleDaysFieldErrors = Partial<Record<ScheduleDaysField, string>>;

// The days, start time and first day of a schedule from a doctor's decision: the staff's form and the
// patient's own. The number of days must match the decision's sessions a week, which only the API
// knows, so it checks that one.
export function readScheduleDaysForm(formData: FormData): { input: ScheduleDaysInput; errors: ScheduleDaysFieldErrors } {
  const input: ScheduleDaysInput = {
    days: readDays(formData),
    startTime: readText(formData, "startTime"),
    startDate: readText(formData, "startDate"),
  };
  const errors = keepErrors<ScheduleDaysField>({
    days: input.days.length > 0 ? undefined : "Choose the days.",
    startTime: SESSION_START_TIMES.includes(input.startTime) ? undefined : "Choose when the session starts.",
    startDate: checkStartDate(input.startDate),
  });
  return { input, errors };
}

// The staff's form: those, for a patient and one of their decisions.
export function readDecisionScheduleForm(formData: FormData): {
  input: DecisionScheduleInput;
  errors: DecisionScheduleFieldErrors;
} {
  const { input: days, errors: dayErrors } = readScheduleDaysForm(formData);
  const input: DecisionScheduleInput = {
    ...days,
    patientId: parseId(readText(formData, "patientId")) ?? 0,
    decisionId: parseId(readText(formData, "decisionId")) ?? 0,
  };
  const errors: DecisionScheduleFieldErrors = {
    ...keepErrors<DecisionScheduleField>({
      patientId: input.patientId ? undefined : "Choose the patient.",
      decisionId: input.decisionId ? undefined : "Choose the doctor's decision.",
    }),
    ...dayErrors,
  };
  return { input, errors };
}

// Dialysis units run two patterns, so a new schedule's form starts on the one that includes today.
const FIRST_PATTERN: DayOfWeek[] = ["saturday", "monday", "wednesday"];
const SECOND_PATTERN: DayOfWeek[] = ["sunday", "tuesday", "thursday"];

export function getUsualDays(today: string): DayOfWeek[] {
  const weekday = getWeekdayName(today).toLowerCase() as DayOfWeek;
  return SECOND_PATTERN.includes(weekday) ? SECOND_PATTERN : FIRST_PATTERN;
}

export type SessionField = "status" | "machineId" | "startTime" | "endTime" | keyof SessionReadings;
export type SessionFieldErrors = Partial<Record<SessionField, string>>;

// Reads a number field; an empty one is null, and anything that isn't a number is NaN.
function readNumber(formData: FormData, name: string): number | null {
  const text = readText(formData, name).replace(",", ".");
  return text ? Number(text) : null;
}

function checkWeight(weight: number | null): string | undefined {
  if (weight === null) return "Enter the weight.";
  if (!(weight >= 5 && weight <= 300)) return "Enter a weight between 5 and 300 kg.";
}

function checkPressure(value: number | null): string | undefined {
  if (value === null) return "Enter the reading.";
  if (!(Number.isInteger(value) && value >= 20 && value <= 300)) return "Enter a whole number between 20 and 300.";
}

function checkPressurePair(systolic: number | null, diastolic: number | null): string | undefined {
  const isPair = systolic !== null && diastolic !== null && systolic > 0 && diastolic > 0;
  return isPair && systolic <= diastolic ? "The upper reading must be higher than the lower one." : undefined;
}

// Only a completed session has readings; for the other statuses they are left empty.
// needsMachine: false on the API, which uses one machine for every session.
export function readSessionForm(
  formData: FormData,
  sessionDate: string,
  needsMachine: boolean,
): { input: SessionInput; errors: SessionFieldErrors } {
  const status = readText(formData, "status") as SessionStatus;
  const notes = readOptionalText(formData, "notes");
  const machineId = parseId(readText(formData, "machineId"));

  if (!SESSION_STATUSES.includes(status)) {
    return { input: emptySession("scheduled", notes), errors: { status: "Choose what happened." } };
  }
  if ((status === "completed" || status === "missed") && sessionDate > getHospitalDate(new Date())) {
    return { input: emptySession(status, notes), errors: { status: "This session has not happened yet. You can cancel it, or record it on the day." } };
  }
  if (status !== "completed") return { input: emptySession(status, notes), errors: {} };

  const readings: SessionReadings = {
    preWeightKg: readNumber(formData, "preWeightKg"),
    postWeightKg: readNumber(formData, "postWeightKg"),
    preBpSystolic: readNumber(formData, "preBpSystolic"),
    preBpDiastolic: readNumber(formData, "preBpDiastolic"),
    postBpSystolic: readNumber(formData, "postBpSystolic"),
    postBpDiastolic: readNumber(formData, "postBpDiastolic"),
    fluidRemovedMl: readNumber(formData, "fluidRemovedMl"),
  };
  const startTime = readText(formData, "startTime");
  const endTime = readText(formData, "endTime");
  const fluid = readings.fluidRemovedMl;
  const errors = keepErrors<SessionField>({
    machineId: machineId || !needsMachine ? undefined : "Choose the machine.",
    startTime: isRealTime(startTime) ? undefined : "Enter when it started.",
    endTime: isRealTime(endTime) ? undefined : "Enter when it ended.",
    preWeightKg: checkWeight(readings.preWeightKg),
    preBpSystolic: checkPressure(readings.preBpSystolic) ?? checkPressurePair(readings.preBpSystolic, readings.preBpDiastolic),
    preBpDiastolic: checkPressure(readings.preBpDiastolic),
    postWeightKg: checkWeight(readings.postWeightKg),
    postBpSystolic: checkPressure(readings.postBpSystolic) ?? checkPressurePair(readings.postBpSystolic, readings.postBpDiastolic),
    postBpDiastolic: checkPressure(readings.postBpDiastolic),
    fluidRemovedMl:
      fluid === null
        ? "Enter how much fluid was removed."
        : Number.isInteger(fluid) && fluid >= 0 && fluid <= 10_000
          ? undefined
          : "Enter whole millilitres between 0 and 10,000.",
  });

  // A session that ends "before" it starts ran past midnight.
  const hasTimes = isRealTime(startTime) && isRealTime(endTime);
  const endDate = endTime <= startTime ? addDays(sessionDate, 1) : sessionDate;
  return {
    input: {
      ...readings,
      machineId,
      status,
      startedAt: hasTimes ? toTimestamp(sessionDate, startTime) : null,
      endedAt: hasTimes ? toTimestamp(endDate, endTime) : null,
      notes,
    },
    errors,
  };
}

// A session marked missed or cancelled: no machine, times or readings.
export function emptySession(status: SessionStatus, notes: string | null): SessionInput {
  return {
    machineId: null,
    status,
    startedAt: null,
    endedAt: null,
    preWeightKg: null,
    postWeightKg: null,
    preBpSystolic: null,
    preBpDiastolic: null,
    postBpSystolic: null,
    postBpDiastolic: null,
    fluidRemovedMl: null,
    notes,
  };
}
