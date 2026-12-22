"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ConfirmState } from "@/components/ui/ConfirmButton";
import { toFormFieldErrors, type ApiRefusal } from "@/lib/api-client";
import { isMockMode } from "@/mocks/mode";
import { requireAccess } from "@/modules/auth/api";
import {
  createSchedule,
  createScheduleFromDecision,
  endSchedule,
  getActiveSchedule,
  getScheduleById,
  getSessionById,
  recordSession,
} from "@/modules/dialysis/api";
import { getScheduleUrl, getSessionsUrl, getSessionUrl } from "@/modules/dialysis/urls";
import {
  emptySession,
  readDecisionScheduleForm,
  readScheduleDaysForm,
  readScheduleForm,
  readSessionForm,
  type DecisionScheduleField,
  type DecisionScheduleFieldErrors,
  type ScheduleFieldErrors,
  type SessionField,
  type SessionFieldErrors,
} from "@/modules/dialysis/validation";
import { getDoctorById } from "@/modules/doctors/api";
import { getPatientById } from "@/modules/patients/api";

// Sessions show on the dialysis page, the patient's profile and the dashboard, so each change
// refreshes every screen.

function finish(path: string): never {
  revalidatePath("/", "layout");
  redirect(path);
}

export type ScheduleState = { errors: ScheduleFieldErrors };

// Mock mode: the whole schedule is typed in.
export async function createScheduleAction(_state: ScheduleState, formData: FormData): Promise<ScheduleState> {
  await requireAccess("planDialysis");

  const { input, errors } = readScheduleForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const [patient, doctor, activeSchedule] = await Promise.all([
    getPatientById(input.patientId),
    getDoctorById(input.doctorId),
    getActiveSchedule(input.patientId),
  ]);
  if (!patient) return { errors: { patientId: "This patient is no longer on file. Choose again." } };
  if (!doctor) return { errors: { doctorId: "This doctor is no longer on the list. Choose again." } };
  if (activeSchedule) {
    return { errors: { patientId: `${patient.fullName} already has an active schedule. End it before making a new one.` } };
  }

  const scheduleId = await createSchedule(input);
  finish(`${getScheduleUrl(scheduleId)}?done=created`);
}

export type DecisionScheduleState = { errors: DecisionScheduleFieldErrors };

const DECISION_SCHEDULE_FIELDS: Record<string, DecisionScheduleField> = {
  patient_id: "patientId",
  decision_id: "decisionId",
  days_of_week: "days",
  start_time: "startTime",
  start_date: "startDate",
};

// The API's refusals of a schedule, next to the field they are about: the decision (404: not this
// patient's; 409: not dialysis, or already scheduled), the first day (after the decision's last day),
// otherwise the days (not as many as the doctor ordered, or none falls before the last day).
function toDecisionScheduleErrors(error: ApiRefusal): DecisionScheduleFieldErrors {
  const errors = toFormFieldErrors(error.fieldErrors, DECISION_SCHEDULE_FIELDS);
  if (Object.keys(errors).length > 0) return errors;
  if (error.status === 404 || error.status === 409) return { decisionId: error.message };
  return error.message.startsWith("start_date") ? { startDate: error.message } : { days: error.message };
}

// The API: the schedule is made from a doctor's dialysis decision.
export async function createScheduleFromDecisionAction(
  _state: DecisionScheduleState,
  formData: FormData,
): Promise<DecisionScheduleState> {
  await requireAccess("planDialysis");

  const { input, errors } = readDecisionScheduleForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const { scheduleId, error } = await createScheduleFromDecision(input.decisionId, input.patientId, input);
  if (error) return { errors: toDecisionScheduleErrors(error) };
  finish(`${getScheduleUrl(scheduleId)}?done=created`);
}

// The patient chooses the days of their own dialysis decision, bound to it. The API takes the patient
// from the sign-in.
export async function createOwnScheduleAction(
  decisionId: number,
  _state: DecisionScheduleState,
  formData: FormData,
): Promise<DecisionScheduleState> {
  await requireAccess("planOwnDialysis");

  const { input, errors } = readScheduleDaysForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const { error } = await createScheduleFromDecision(decisionId, null, input);
  if (error) return { errors: toDecisionScheduleErrors(error) };
  finish("/my-record?done=dialysis");
}

// From the schedule's own page.
export async function endScheduleAction(scheduleId: number): Promise<ConfirmState> {
  await requireAccess("endSchedules");

  const schedule = await getScheduleById(scheduleId);
  if (!schedule?.isActive) return { error: "This schedule has already ended." };

  const error = await endSchedule(scheduleId); // the API: e.g. another doctor's schedule
  if (error) return { error: error.message };
  finish(`${getScheduleUrl(scheduleId)}?done=ended`);
}

// The API's session page can end the session's schedule too.
export async function endScheduleFromSessionAction(
  scheduleId: number,
  sessionId: number,
  sessionDate: string,
): Promise<ConfirmState> {
  await requireAccess("endSchedules");

  const error = await endSchedule(scheduleId);
  if (error) return { error: error.message };
  finish(`${getSessionUrl(sessionId, sessionDate)}&done=ended`);
}

export type SessionState = { errors: SessionFieldErrors };

const SESSION_FIELDS: Record<string, SessionField> = {
  started_at: "startTime",
  ended_at: "endTime",
  pre_weight_kg: "preWeightKg",
  post_weight_kg: "postWeightKg",
  pre_bp_systolic: "preBpSystolic",
  pre_bp_diastolic: "preBpDiastolic",
  post_bp_systolic: "postBpSystolic",
  post_bp_diastolic: "postBpDiastolic",
  fluid_removed_ml: "fluidRemovedMl",
};

// sessionDate: the API finds the session in its day's list.
export async function recordSessionAction(
  sessionId: number,
  sessionDate: string,
  _state: SessionState,
  formData: FormData,
): Promise<SessionState> {
  await requireAccess("recordSessions");

  const session = await getSessionById(sessionId, sessionDate);
  if (!session) return { errors: { status: "This session no longer exists." } };
  const { input, errors } = readSessionForm(formData, session.sessionDate, isMockMode);
  if (Object.keys(errors).length > 0) return { errors };

  const error = await recordSession(sessionId, input);
  if (error) {
    // A rule about the whole session (it ends in the future, it has not started…) goes on "What happened".
    const fieldErrors = toFormFieldErrors(error.fieldErrors, SESSION_FIELDS);
    return { errors: Object.keys(fieldErrors).length > 0 ? fieldErrors : { status: Object.values(error.fieldErrors)[0] ?? error.message } };
  }
  if (!isMockMode) finish(`${getSessionsUrl()}?done=recorded`);
  finish(session.scheduleId ? `${getScheduleUrl(session.scheduleId)}?done=recorded` : "/dialysis");
}

// The API: a session marked missed (once it has started) or cancelled (before it starts), from its page.
export async function closeSessionAction(
  sessionId: number,
  sessionDate: string,
  status: "missed" | "cancelled",
): Promise<ConfirmState> {
  await requireAccess("recordSessions");

  const error = await recordSession(sessionId, emptySession(status, null));
  if (error) return { error: error.message };
  finish(`${getSessionsUrl()}?done=${status}`);
}
