import { addDays, getHospitalDate, isRealIsoDate, isRealTime, toTimestamp } from "@/lib/dates";
import { keepErrors, parseId, readOptionalText, readText } from "@/lib/form-data";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import {
  OPERATION_STATUSES,
  type DecisionOperationInput,
  type OperationInput,
  type OperationResultInput,
  type OperationStatus,
  type TeamMemberInput,
} from "@/modules/operations/types";

export type OperationField = "patientId" | "name" | "date" | "time" | "team" | "status" | "outcome";
export type OperationFieldErrors = Partial<Record<OperationField, string>>;

function checkTeam(team: { doctorId: number | null; role: string }[]): string | undefined {
  if (team.length === 0) return "Add at least one doctor.";
  if (team.some((member) => !member.doctorId)) return "Choose a doctor in every row, or remove the row.";
  if (team.some((member) => !member.role)) return "Write each doctor's role in the operation.";
  if (new Set(team.map((member) => member.doctorId)).size < team.length) return "The same doctor is on the team twice.";
}

function checkDate(date: string, status: OperationStatus): string | undefined {
  if (!isRealIsoDate(date)) return "Choose the date.";
  const today = getHospitalDate(new Date());
  if (status === "scheduled" && date < today) return "This date has passed. Choose a later one, or change the status.";
  if (status === "completed" && date > today) return "A completed operation can't be in the future.";
}

export function readOperationForm(formData: FormData): { input: OperationInput; errors: OperationFieldErrors } {
  const roles = formData.getAll("teamRole").map((role) => String(role).trim());
  // The team rows send their doctor and role in the same order.
  const team = formData.getAll("teamDoctorId").map((doctorId, index) => ({ doctorId: parseId(doctorId), role: roles[index] ?? "" }));
  const name = readText(formData, "name");
  const date = readText(formData, "date");
  const time = readText(formData, "time");
  const status = readText(formData, "status") as OperationStatus;
  const patientId = parseId(readText(formData, "patientId"));
  const outcome = status === "completed" ? readOptionalText(formData, "outcome") : null; // only a completed one has it

  const errors = keepErrors<OperationField>({
    patientId: patientId ? undefined : "Choose the patient.",
    name: name ? undefined : "Write the name of the operation.",
    date: checkDate(date, status),
    time: isRealTime(time) ? undefined : "Choose the start time.",
    team: checkTeam(team),
    status: OPERATION_STATUSES.includes(status) ? undefined : "Choose the status.",
    outcome: status === "completed" && !outcome ? "Write what came of the operation. The patient's history shows it." : undefined,
  });
  return {
    input: {
      patientId: patientId ?? 0,
      name,
      scheduledAt: isRealIsoDate(date) && isRealTime(time) ? toTimestamp(date, time) : "",
      status,
      team: team.map((member) => ({ doctorId: member.doctorId ?? 0, role: member.role })),
      outcome,
      notes: readOptionalText(formData, "notes"),
    },
    errors,
  };
}

export type DecisionOperationField = "patientId" | "decisionId" | "date" | "time";
export type DecisionOperationFieldErrors = Partial<Record<DecisionOperationField, string>>;

// The API's time rules for an operation: in the future, at most a year ahead, any minute.
function readOperationTime(formData: FormData): { scheduledAt: string; errors: { date?: string; time?: string } } {
  const date = readText(formData, "date");
  const time = readText(formData, "time");
  const isRealMoment = isRealIsoDate(date) && isRealTime(time);
  const scheduledAt = isRealMoment ? toTimestamp(date, time) : "";
  const today = getHospitalDate(new Date());
  const errors = {
    date: !isRealIsoDate(date)
      ? "Choose the date."
      : date < today
        ? "This date has passed. Choose today or a later date."
        : date > addDays(today, MAX_BOOKING_DAYS_AHEAD)
          ? `Choose a day at most ${MAX_BOOKING_DAYS_AHEAD} days from today.`
          : undefined,
    time: !isRealTime(time)
      ? "Choose the start time."
      : isRealMoment && scheduledAt <= new Date().toISOString()
        ? "This time has passed. Choose a later one."
        : undefined,
  };
  return { scheduledAt, errors };
}

// The API's form: the time for a doctor's operation decision.
export function readDecisionOperationForm(formData: FormData): {
  input: DecisionOperationInput;
  errors: DecisionOperationFieldErrors;
} {
  const time = readOperationTime(formData);
  const input: DecisionOperationInput = {
    patientId: parseId(readText(formData, "patientId")) ?? 0,
    decisionId: parseId(readText(formData, "decisionId")) ?? 0,
    scheduledAt: time.scheduledAt,
  };
  const errors = keepErrors<DecisionOperationField>({
    patientId: input.patientId ? undefined : "Choose the patient.",
    decisionId: input.decisionId ? undefined : "Choose the doctor's decision.",
    ...time.errors,
  });
  return { input, errors };
}

export type OperationResultField = "status" | "outcome" | "notes";
export type OperationResultFieldErrors = Partial<Record<OperationResultField, string>>;

// The API's "done / not done". Both texts are optional there; a completed one asks for the outcome,
// as the mock form does, because the patient's history shows it.
export function readOperationResultForm(formData: FormData): {
  input: OperationResultInput;
  errors: OperationResultFieldErrors;
} {
  const status = readText(formData, "status");
  const outcome = readOptionalText(formData, "outcome");
  const isResult = status === "completed" || status === "cancelled";
  const errors = keepErrors<OperationResultField>({
    status: isResult ? undefined : "Choose what happened.",
    outcome: status === "completed" && !outcome ? "Write what came of the operation. The patient's history shows it." : undefined,
  });
  return {
    input: { status: status === "completed" ? "completed" : "cancelled", outcome, notes: readOptionalText(formData, "notes") },
    errors,
  };
}

export type TeamMemberField = "doctorId" | "role";
export type TeamMemberFieldErrors = Partial<Record<TeamMemberField, string>>;

// The API's team role: 2 to 100 characters.
export function readTeamMemberForm(formData: FormData): { input: TeamMemberInput; errors: TeamMemberFieldErrors } {
  const doctorId = parseId(readText(formData, "doctorId"));
  const role = readText(formData, "role");
  const errors = keepErrors<TeamMemberField>({
    doctorId: doctorId ? undefined : "Choose the doctor.",
    role: role.length >= 2 ? undefined : "Write the doctor's role in the operation, e.g. Anaesthetist.",
  });
  return { input: { doctorId: doctorId ?? 0, role }, errors };
}

export type RenameOperationFieldErrors = Partial<Record<"name", string>>;

// The API's operation name: 2 to 150 characters (the input stops at 150).
export function readRenameOperationForm(formData: FormData): { name: string; errors: RenameOperationFieldErrors } {
  const name = readText(formData, "name");
  return { name, errors: keepErrors<"name">({ name: name.length >= 2 ? undefined : "Write the name of the operation." }) };
}

export type RescheduleOperationField = "date" | "time";
export type RescheduleOperationFieldErrors = Partial<Record<RescheduleOperationField, string>>;

// The API's move of an operation: the same time rules as booking one.
export function readRescheduleOperationForm(formData: FormData): {
  scheduledAt: string;
  errors: RescheduleOperationFieldErrors;
} {
  const { scheduledAt, errors } = readOperationTime(formData);
  return { scheduledAt, errors: keepErrors<RescheduleOperationField>(errors) };
}
