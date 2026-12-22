"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ConfirmState } from "@/components/ui/ConfirmButton";
import { requireAccess } from "@/modules/auth/api";
import { createSchedule, endSchedule, getActiveSchedule, getScheduleById, getSessionById, recordSession } from "@/modules/dialysis/api";
import { getScheduleUrl } from "@/modules/dialysis/urls";
import {
  readScheduleForm,
  readSessionForm,
  type ScheduleFieldErrors,
  type SessionFieldErrors,
} from "@/modules/dialysis/validation";
import { getDoctorById } from "@/modules/doctors/api";
import { getPatientById } from "@/modules/patients/api";

// Sessions show on the dialysis page, the patient's profile and the dashboard, so each change
// refreshes every screen.

export type ScheduleState = { errors: ScheduleFieldErrors };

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
  revalidatePath("/", "layout");
  redirect(`${getScheduleUrl(scheduleId)}?done=created`);
}

export async function endScheduleAction(scheduleId: number): Promise<ConfirmState> {
  await requireAccess("planDialysis");

  const schedule = await getScheduleById(scheduleId);
  if (!schedule?.isActive) return { error: "This schedule has already ended." };

  await endSchedule(scheduleId);
  revalidatePath("/", "layout");
  redirect(`${getScheduleUrl(scheduleId)}?done=ended`);
}

export type SessionState = { errors: SessionFieldErrors };

export async function recordSessionAction(sessionId: number, _state: SessionState, formData: FormData): Promise<SessionState> {
  await requireAccess("recordSessions");

  const session = await getSessionById(sessionId);
  if (!session) return { errors: { status: "This session no longer exists." } };
  const { input, errors } = readSessionForm(formData, session.sessionDate);
  if (Object.keys(errors).length > 0) return { errors };

  await recordSession(sessionId, input);
  revalidatePath("/", "layout");
  redirect(session.scheduleId ? `${getScheduleUrl(session.scheduleId)}?done=recorded` : "/dialysis");
}
