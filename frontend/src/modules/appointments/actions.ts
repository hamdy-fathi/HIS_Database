"use server";

import { revalidatePath } from "next/cache";
import { forbidden, notFound, redirect } from "next/navigation";
import type { ConfirmState } from "@/components/ui/ConfirmButton";
import { toFormFieldErrors } from "@/lib/api-client";
import { getHospitalDate, isRealIsoDate } from "@/lib/dates";
import {
  addDecision,
  bookAppointment,
  bookFollowUp,
  cancelAppointment,
  completeAppointment,
  getAppointmentById,
  getFreeDays,
  getUpcomingVisits,
  rescheduleAppointment,
  VISIT_MINUTES,
  type VisitError,
} from "@/modules/appointments/api";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import type { FreeDay } from "@/modules/appointments/types";
import {
  readBookingForm,
  readCompletionForm,
  readDecisionForm,
  readVisitTimeForm,
  type BookingErrors,
  type CompletionErrors,
  type CompletionValues,
  type DecisionErrors,
  type DecisionValues,
  type VisitTimeErrors,
} from "@/modules/appointments/validation";
import { getCurrentUser, requireAccess } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import type { User } from "@/modules/auth/types";

// Every action checks the role itself: actions can be called directly, not only from our pages.
// A visit shows on many screens (list, calendar, profiles, dashboard), so each change refreshes them all.

// The API's field names → the forms' field names. The API only names fields its request had, and
// each request is built from one form, so a message always lands on a field of that form.
const FORM_FIELDS: Record<string, string> = {
  patient_id: "patientId",
  doctor_id: "doctorId",
  scheduled_at: "scheduledAt",
  notes: "notes",
  outcome: "outcome",
  price_paid: "pricePaid",
  sessions_per_week: "sessionsPerWeek",
  duration_minutes: "durationMinutes",
  end_date: "endDate",
  operation_name: "operationName",
};

// A refused change, shown on the form: next to the field the API named, otherwise next to `field`
// (409: the time was taken a moment ago, the visit has started, it is no longer booked…).
function toFormErrors<Field extends string>(error: VisitError, field: Field): Partial<Record<Field, string>> {
  const errors = toFormFieldErrors(error.fieldErrors, FORM_FIELDS) as Partial<Record<Field, string>>;
  if (Object.keys(errors).length > 0) return errors;
  return { [field]: Object.values(error.fieldErrors)[0] ?? error.message } as Partial<Record<Field, string>>;
}

function finish(path: string): never {
  revalidatePath("/", "layout");
  redirect(path);
}

// The visit, if this person may see it; a doctor may only close and carry on from their own.
// The visit's own doctor, or the admin, who may do anything a doctor may (as on the API).
async function requireVisitDoctorOrAdmin(appointmentId: number, user: User) {
  const appointment = await getAppointmentById(appointmentId);
  if (!appointment) notFound();
  if (appointment.doctor.id !== user.id && user.role !== "admin") forbidden();
  return appointment;
}

// Reception and the admin move or cancel any booked visit, a doctor and a patient their own:
// a visit they can't see is one they can't change.
async function requireVisitChanger(appointmentId: number): Promise<User> {
  const signedIn = await getCurrentUser();
  const user = signedIn && can(signedIn, "bookOwnVisit") ? signedIn : await requireAccess("changeAppointments");
  if (!(await getAppointmentById(appointmentId))) notFound();
  return user;
}

export type BookingState = { errors: BookingErrors };

export async function bookAppointmentAction(_state: BookingState, formData: FormData): Promise<BookingState> {
  await requireAccess("bookAppointments");

  const { errors, input } = readBookingForm(formData, true);
  if (Object.keys(errors).length > 0) return { errors };

  const { visitId, error } = await bookAppointment(input);
  if (error) {
    const field = error.status === 404 ? (error.message.includes("Patient") ? "patientId" : "doctorId") : "scheduledAt";
    return { errors: toFormErrors<keyof BookingErrors>(error, field) };
  }
  finish(`${getAppointmentUrl(visitId)}?done=booked`);
}

// A patient books a consultation for themselves: who it is for comes from the session.
export async function bookOwnVisitAction(_state: BookingState, formData: FormData): Promise<BookingState> {
  await requireAccess("bookOwnVisit");

  const { errors, input } = readBookingForm(formData, false);
  if (Object.keys(errors).length > 0) return { errors };

  // The API checks the doctor's day, not the patient's: two visits at once would be a mistake.
  const start = new Date(input.scheduledAt).getTime();
  const ownVisits = await getUpcomingVisits();
  if (ownVisits.some((visit) => Math.abs(new Date(visit.scheduledAt).getTime() - start) < VISIT_MINUTES * 60_000)) {
    return { errors: { scheduledAt: "You already have a visit at that time. Choose another one." } };
  }

  const { visitId, error } = await bookAppointment(input);
  if (error) {
    revalidatePath("/", "layout"); // the free times shown may be out of date
    return { errors: toFormErrors<keyof BookingErrors>(error, error.status === 404 ? "doctorId" : "scheduledAt") };
  }
  finish(`/my-record?done=booked&visit=${visitId}`);
}

export type VisitTimeState = { errors: VisitTimeErrors };

export async function rescheduleAppointmentAction(
  appointmentId: number,
  _state: VisitTimeState,
  formData: FormData,
): Promise<VisitTimeState> {
  const user = await requireVisitChanger(appointmentId);

  const { errors, input } = readVisitTimeForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const { error } = await rescheduleAppointment(appointmentId, input.scheduledAt);
  if (error) return { errors: toFormErrors<keyof VisitTimeErrors>(error, "scheduledAt") };
  finish(user.role === "patient" ? `/my-record?done=moved&visit=${appointmentId}` : `${getAppointmentUrl(appointmentId)}?done=moved`);
}

export async function cancelAppointmentAction(appointmentId: number): Promise<ConfirmState> {
  const user = await requireVisitChanger(appointmentId);

  const { error } = await cancelAppointment(appointmentId);
  if (error) return { error: error.message };
  finish(user.role === "patient" ? "/my-record?done=cancelled" : `${getAppointmentUrl(appointmentId)}?done=cancelled`);
}

export type CompleteState = { errors: CompletionErrors; values: CompletionValues };

// The visit's own doctor (or the admin) writes its outcome, any time (also before its start).
export async function completeAppointmentAction(
  appointmentId: number,
  _state: CompleteState,
  formData: FormData,
): Promise<CompleteState> {
  const user = await requireAccess("completeAppointments");
  await requireVisitDoctorOrAdmin(appointmentId, user);

  const { values, errors, input } = readCompletionForm(formData);
  if (Object.keys(errors).length > 0) return { errors, values };

  const { error } = await completeAppointment(appointmentId, input);
  if (error) return { errors: toFormErrors<keyof CompletionErrors>(error, "outcome"), values };
  finish(`${getAppointmentUrl(appointmentId)}?done=completed`);
}

// The doctor (or the admin) books the next visit of a completed visit, with the same doctor.
export async function bookFollowUpAction(
  appointmentId: number,
  _state: VisitTimeState,
  formData: FormData,
): Promise<VisitTimeState> {
  const user = await requireAccess("completeAppointments");
  await requireVisitDoctorOrAdmin(appointmentId, user);

  const { errors, input } = readVisitTimeForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const { visitId, error } = await bookFollowUp(appointmentId, input);
  if (error) return { errors: toFormErrors<keyof VisitTimeErrors>(error, "scheduledAt") };
  finish(`${getAppointmentUrl(visitId)}?done=booked`);
}

export type DecisionState = { errors: DecisionErrors; values: DecisionValues };

// At the end of a completed visit the doctor (or the admin) decides on dialysis or an operation.
export async function addDecisionAction(
  appointmentId: number,
  _state: DecisionState,
  formData: FormData,
): Promise<DecisionState> {
  const user = await requireAccess("decideTreatment");
  await requireVisitDoctorOrAdmin(appointmentId, user);

  const { values, errors, input } = readDecisionForm(formData, getHospitalDate(new Date()));
  if (Object.keys(errors).length > 0) return { errors, values };

  const result = await addDecision(appointmentId, input);
  if (result.error) return { errors: toFormErrors<keyof DecisionErrors>(result.error, "decisionType"), values };
  // The decision's number is shown, because reception needs it to plan the sessions or book the operation.
  const number = result.decisionId ? `&decision=${result.decisionId}&treatment=${input.decisionType}` : "";
  finish(`${getAppointmentUrl(appointmentId)}?done=decided${number}`);
}

// The time pickers ask for a doctor's free times a week at a time, as the person browses.
export async function getFreeWeekAction(doctorId: number, firstDay: string): Promise<FreeDay[]> {
  const user = await getCurrentUser();
  if (!user || !Number.isInteger(doctorId) || !isRealIsoDate(firstDay)) return [];
  return getFreeDays(doctorId, firstDay, 7);
}
