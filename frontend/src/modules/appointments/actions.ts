"use server";

import { revalidatePath } from "next/cache";
import { forbidden, redirect } from "next/navigation";
import type { ConfirmState } from "@/components/ui/ConfirmButton";
import { addMinutes, getHospitalDate, isRealIsoDate, toTimestamp } from "@/lib/dates";
import { readText } from "@/lib/form-data";
import {
  bookAppointment,
  cancelAppointment,
  completeAppointment,
  getAppointmentById,
  getAvailability,
  getBusyTimes,
  getUpcomingVisits,
  rescheduleAppointment,
  SLOT_MINUTES,
  type DoubleBooking,
} from "@/modules/appointments/api";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import type { BusyTime } from "@/modules/appointments/types";
import {
  readBookingForm,
  readOwnVisitForm,
  readVisitTime,
  validateOutcome,
  type BookingFieldErrors,
  type BookingValues,
  type OwnVisitErrors,
  type VisitTimeValues,
} from "@/modules/appointments/validation";
import { requireAccess } from "@/modules/auth/api";
import { getDoctorById } from "@/modules/doctors/api";
import { getPatientById } from "@/modules/patients/api";

// Every action checks the role itself: actions can be called directly, not only from our pages.
// A visit shows on many screens (list, calendar, profiles, dashboard), so each change refreshes them all.

function describeDoubleBooking(doctorName: string, { busy }: DoubleBooking): string {
  return `Dr. ${doctorName} already has a visit from ${busy.start} to ${busy.end}. Choose another time.`;
}

export type BookingState = { errors: BookingFieldErrors; values: BookingValues };

// Bound to the original visit for a follow-up: bookAppointmentAction.bind(null, followUpOfId)
export async function bookAppointmentAction(
  followUpOfId: number | null,
  _state: BookingState,
  formData: FormData,
): Promise<BookingState> {
  await requireAccess("bookAppointments");

  const { values, errors, input } = readBookingForm(formData, followUpOfId);
  if (Object.keys(errors).length > 0) return { errors, values };

  const [patient, doctor, original] = await Promise.all([
    getPatientById(input.patientId),
    getDoctorById(input.doctorId),
    followUpOfId ? getAppointmentById(followUpOfId) : null,
  ]);
  if (!patient) return { errors: { patientId: "This patient is no longer on file. Choose again." }, values };
  if (!doctor) return { errors: { doctorId: "This doctor is no longer on the list. Choose again." }, values };
  if (original && original.patient.id !== patient.id) {
    return { errors: { patientId: `This follow-up is for ${original.patient.fullName}.` }, values };
  }

  const result = await bookAppointment(input);
  if ("busy" in result) return { errors: { time: describeDoubleBooking(doctor.fullName, result) }, values };

  revalidatePath("/", "layout");
  redirect(`${getAppointmentUrl(result.id)}?done=booked`);
}

export type OwnVisitState = { errors: OwnVisitErrors };

// A patient books a consultation for themselves. The form only names a doctor and one of their free
// half hours; who it is for comes from the session. The page may have been open for a while, so the
// time is looked up again here, and bookAppointment refuses it if someone else is a moment faster.
export async function bookOwnVisitAction(_state: OwnVisitState, formData: FormData): Promise<OwnVisitState> {
  const patient = await requireAccess("bookOwnVisit");

  const { values, errors } = readOwnVisitForm(formData);
  if (Object.keys(errors).length > 0) return { errors };

  const doctor = await getDoctorById(Number(values.doctorId));
  if (!doctor) return { errors: { doctorId: "This doctor is no longer on the list. Choose again." } };

  const scheduledAt = toTimestamp(values.date, values.time);
  const endsAt = addMinutes(scheduledAt, SLOT_MINUTES);
  const ownVisits = await getUpcomingVisits(patient.id);
  if (ownVisits.some((visit) => visit.scheduledAt < endsAt && scheduledAt < visit.endsAt)) {
    return { errors: { time: "You already have a visit at that time. Choose another one." } };
  }

  const days = await getAvailability(doctor.id);
  const isOffered = days.some((day) => day.date === values.date && day.times.includes(values.time));
  const result = isOffered
    ? await bookAppointment({
        patientId: patient.id,
        doctorId: doctor.id,
        scheduledAt,
        endsAt,
        type: "consultation",
        notes: values.notes || null,
        followUpOfId: null,
      })
    : null;
  if (!result || "busy" in result) {
    revalidatePath("/", "layout"); // the page shows the times that are still free
    return { errors: { time: `${values.time} is no longer free. Choose another time.` } };
  }

  revalidatePath("/", "layout");
  redirect(`/my-record?done=booked&visit=${result.id}`);
}

export type RescheduleState = { errors: BookingFieldErrors; values: VisitTimeValues };

export async function rescheduleAppointmentAction(
  appointmentId: number,
  _state: RescheduleState,
  formData: FormData,
): Promise<RescheduleState> {
  await requireAccess("bookAppointments");

  const { values, errors, scheduledAt, endsAt } = readVisitTime(formData);
  if (Object.keys(errors).length > 0) return { errors, values };

  const appointment = await getAppointmentById(appointmentId);
  if (appointment?.status !== "booked") {
    return { errors: { date: "This visit is no longer booked, so it can't be moved." }, values };
  }

  const clash = await rescheduleAppointment(appointmentId, { scheduledAt, endsAt });
  if (clash) return { errors: { time: describeDoubleBooking(appointment.doctor.fullName, clash) }, values };

  revalidatePath("/", "layout");
  redirect(`${getAppointmentUrl(appointmentId)}?done=moved`);
}

export async function cancelAppointmentAction(appointmentId: number): Promise<ConfirmState> {
  await requireAccess("bookAppointments");

  const appointment = await getAppointmentById(appointmentId);
  if (appointment?.status !== "booked") return { error: "This visit is no longer booked, so it can't be cancelled." };

  await cancelAppointment(appointmentId);
  revalidatePath("/", "layout");
  redirect(`${getAppointmentUrl(appointmentId)}?done=cancelled`);
}

export type CompleteState = { error: string | null; outcome: string };

// Only the visit's own doctor writes its outcome, on the day of the visit or after it.
export async function completeAppointmentAction(
  appointmentId: number,
  _state: CompleteState,
  formData: FormData,
): Promise<CompleteState> {
  const user = await requireAccess("completeAppointments");
  const appointment = await getAppointmentById(appointmentId);
  if (appointment?.doctor.id !== user.id) forbidden();

  const outcome = readText(formData, "outcome");
  if (appointment.status !== "booked") return { error: "This visit is no longer booked.", outcome };
  if (getHospitalDate(appointment.scheduledAt) > getHospitalDate(new Date())) {
    return { error: "This visit has not happened yet. You can complete it on the day.", outcome };
  }
  const error = validateOutcome(outcome);
  if (error) return { error, outcome };

  await completeAppointment(appointmentId, outcome);
  revalidatePath("/", "layout");
  redirect(`${getAppointmentUrl(appointmentId)}?done=completed`);
}

// The booking form asks when the chosen doctor is taken, before anything is sent.
export async function getBusyTimesAction(doctorId: number, date: string, exceptId?: number): Promise<BusyTime[]> {
  await requireAccess("bookAppointments");
  return isRealIsoDate(date) ? getBusyTimes(doctorId, date, exceptId) : [];
}
