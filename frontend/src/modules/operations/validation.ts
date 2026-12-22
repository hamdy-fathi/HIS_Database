import { getHospitalDate, isRealIsoDate, isRealTime, toTimestamp } from "@/lib/dates";
import { keepErrors, parseId, readOptionalText, readText } from "@/lib/form-data";
import { OPERATION_STATUSES, type OperationInput, type OperationStatus } from "@/modules/operations/types";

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
