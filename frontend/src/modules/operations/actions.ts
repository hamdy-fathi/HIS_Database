"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ConfirmState } from "@/components/ui/ConfirmButton";
import { toFormFieldErrors, type ApiRefusal } from "@/lib/api-client";
import { requireAccess } from "@/modules/auth/api";
import { getDoctors } from "@/modules/doctors/api";
import {
  addTeamMember,
  createOperationFromDecision,
  getOperationById,
  recordOperationResult,
  removeTeamMember,
  renameOperation,
  rescheduleOperation,
  saveOperation,
} from "@/modules/operations/api";
import { getOperationUrl } from "@/modules/operations/urls";
import {
  readDecisionOperationForm,
  readOperationForm,
  readOperationResultForm,
  readRenameOperationForm,
  readOperationTimeForm,
  readTeamMemberForm,
  type DecisionOperationField,
  type DecisionOperationFieldErrors,
  type OperationFieldErrors,
  type OperationResultFieldErrors,
  type RenameOperationFieldErrors,
  type OperationTimeFieldErrors,
  type TeamMemberFieldErrors,
} from "@/modules/operations/validation";
import { getPatientById } from "@/modules/patients/api";

export type OperationState = { errors: OperationFieldErrors };

// Mock mode: bound to one operation on the edit page, or to null for a new one.
export async function saveOperationAction(
  operationId: number | null,
  _state: OperationState,
  formData: FormData,
): Promise<OperationState> {
  await requireAccess(operationId ? "editOperations" : "planOperations");

  const { input, errors } = readOperationForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  // The form can't change the patient of a saved operation, so the action doesn't either.
  const saved = operationId ? await getOperationById(operationId) : null;
  if (operationId && !saved) return { errors: { name: "This operation no longer exists." } };
  if (saved) input.patientId = saved.patient.id;

  const [patient, doctors] = await Promise.all([getPatientById(input.patientId), getDoctors()]);
  if (!patient) return { errors: { patientId: "This patient is no longer on file. Choose again." } };
  if (input.team.some((member) => !doctors.some((doctor) => doctor.id === member.doctorId))) {
    return { errors: { team: "One of these doctors is no longer on the list. Choose again." } };
  }

  const id = await saveOperation(operationId, input);
  revalidatePath("/", "layout"); // the patient's history and the dashboard show it too
  redirect(getOperationUrl(id, input.patientId, operationId ? "saved" : "added"));
}

export type DecisionOperationState = { errors: DecisionOperationFieldErrors };

const DECISION_OPERATION_FIELDS: Record<string, DecisionOperationField> = {
  patient_id: "patientId",
  decision_id: "decisionId",
  scheduled_at: "date",
};

// The API's refusals, next to the field they are about: the decision (404: not this patient's;
// 409: not an operation decision, or it already has an operation), else the time.
function toDecisionOperationErrors(error: ApiRefusal): DecisionOperationFieldErrors {
  const errors = toFormFieldErrors(error.fieldErrors, DECISION_OPERATION_FIELDS);
  if (Object.keys(errors).length > 0) return errors;
  if (error.status === 404 || error.status === 409) return { decisionId: error.message };
  return { date: error.message };
}

// The API: the operation is made from a doctor's operation decision; its page then says it is booked.
export async function createOperationFromDecisionAction(
  _state: DecisionOperationState,
  formData: FormData,
): Promise<DecisionOperationState> {
  await requireAccess("planOperations");

  const { input, errors } = readDecisionOperationForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const { operationId, error } = await createOperationFromDecision(input.decisionId, input.patientId, input.scheduledAt);
  if (error) return { errors: toDecisionOperationErrors(error) };
  revalidatePath("/", "layout");
  redirect(getOperationUrl(operationId, input.patientId, "booked"));
}

// The API's changes of one operation. Each is bound to the operation and its patient (for the page to
// return to). A refusal with no field of its own (403 not in the team, 404, 409 not scheduled any
// more, or its time has / hasn't come) is shown on the form's first field.

export type OperationResultState = { errors: OperationResultFieldErrors };

export async function recordOperationResultAction(
  operationId: number,
  patientId: number,
  _state: OperationResultState,
  formData: FormData,
): Promise<OperationResultState> {
  await requireAccess("editOperations");

  const { input, errors } = readOperationResultForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const error = await recordOperationResult(operationId, input);
  if (error) {
    const fieldErrors = toFormFieldErrors(error.fieldErrors, { outcome: "outcome", notes: "notes" } as const);
    return { errors: Object.keys(fieldErrors).length > 0 ? fieldErrors : { status: error.message } };
  }
  revalidatePath("/", "layout");
  redirect(getOperationUrl(operationId, patientId, "recorded"));
}

export type TeamMemberState = { errors: TeamMemberFieldErrors };

export async function addTeamMemberAction(
  operationId: number,
  patientId: number,
  _state: TeamMemberState,
  formData: FormData,
): Promise<TeamMemberState> {
  await requireAccess("editOperations");

  const { input, errors } = readTeamMemberForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const error = await addTeamMember(operationId, input);
  if (error) {
    const fieldErrors = toFormFieldErrors(error.fieldErrors, { doctor_id: "doctorId", team_role: "role" } as const);
    return { errors: Object.keys(fieldErrors).length > 0 ? fieldErrors : { doctorId: error.message } };
  }
  revalidatePath("/", "layout");
  redirect(getOperationUrl(operationId, patientId, "team"));
}

// From the team on the edit page. A refusal (e.g. the last doctor) shows in the dialog.
export async function removeTeamMemberAction(operationId: number, patientId: number, doctorId: number): Promise<ConfirmState> {
  await requireAccess("editOperations");

  const error = await removeTeamMember(operationId, doctorId);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  redirect(getOperationUrl(operationId, patientId, "removed"));
}

export type RenameOperationState = { errors: RenameOperationFieldErrors };

export async function renameOperationAction(
  operationId: number,
  patientId: number,
  _state: RenameOperationState,
  formData: FormData,
): Promise<RenameOperationState> {
  await requireAccess("editOperations");

  const { name, errors } = readRenameOperationForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const error = await renameOperation(operationId, name);
  if (error) {
    const fieldErrors = toFormFieldErrors(error.fieldErrors, { operation_name: "name" } as const);
    return { errors: Object.keys(fieldErrors).length > 0 ? fieldErrors : { name: error.message } };
  }
  revalidatePath("/", "layout");
  redirect(getOperationUrl(operationId, patientId, "renamed"));
}

export type OperationTimeState = { errors: OperationTimeFieldErrors };

// The API's refusal of a time goes on the date, also one with no field of its own (404, 409).
function toOperationTimeErrors(error: ApiRefusal): OperationTimeFieldErrors {
  const fieldErrors = toFormFieldErrors(error.fieldErrors, { scheduled_at: "date" } as const);
  return Object.keys(fieldErrors).length > 0 ? fieldErrors : { date: error.message };
}

// The patient chooses the time of their own operation decision, bound to it. The API takes the
// patient from the sign-in, and booking it is how the patient accepts the operation.
export async function createOwnOperationAction(
  decisionId: number,
  _state: OperationTimeState,
  formData: FormData,
): Promise<OperationTimeState> {
  await requireAccess("planOwnOperation");

  const { scheduledAt, errors } = readOperationTimeForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const { error } = await createOperationFromDecision(decisionId, null, scheduledAt);
  if (error) return { errors: toOperationTimeErrors(error) };
  revalidatePath("/", "layout");
  redirect("/my-record?done=operation");
}

export async function rescheduleOperationAction(
  operationId: number,
  patientId: number,
  _state: OperationTimeState,
  formData: FormData,
): Promise<OperationTimeState> {
  await requireAccess("editOperations");

  const { scheduledAt, errors } = readOperationTimeForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const error = await rescheduleOperation(operationId, scheduledAt);
  if (error) return { errors: toOperationTimeErrors(error) };
  revalidatePath("/", "layout");
  redirect(getOperationUrl(operationId, patientId, "moved"));
}
