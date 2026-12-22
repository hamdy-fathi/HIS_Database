import { addDays, addMinutes, getHospitalDate, getHospitalTime, toTimestamp } from "@/lib/dates";
import { findUser, getMockDatabase, getMockFileUrl, getNextId } from "@/mocks/database";
import type { AppointmentRow } from "@/mocks/tables";
import type {
  Appointment,
  AppointmentFilters,
  AppointmentInput,
  AppointmentsPage,
  BusyTime,
  CalendarSync,
  DoctorFreeTimes,
  FreeDay,
} from "@/modules/appointments/types";
import { getCurrentUser } from "@/modules/auth/api";
import type { DoctorSummary } from "@/modules/doctors/types";
import { matchesPatientSearch } from "@/modules/patients/search";

export const APPOINTMENTS_PER_PAGE = 12;

// The doctor already has a visit at that time. The form shows it next to the time field.
export type DoubleBooking = { busy: BusyTime };

function getCalendarSync(row: AppointmentRow): CalendarSync {
  const doctor = getMockDatabase().doctors.find((candidate) => candidate.user_id === row.doctor_id);
  if (!doctor?.google_calendar_id) return "not_linked";
  if (row.status === "cancelled") return "removed";
  return row.google_event_id ? "created" : "waiting";
}

function toAppointment(row: AppointmentRow): Appointment {
  const patient = findUser(row.patient_id);
  const doctor = findUser(row.doctor_id);
  const specialty = getMockDatabase().doctors.find((candidate) => candidate.user_id === doctor.id)?.specialty ?? "";
  return {
    id: row.id,
    patient: { id: patient.id, fullName: patient.full_name, sex: patient.sex, photoUrl: getMockFileUrl(patient.photo_key) },
    doctor: { id: doctor.id, fullName: doctor.full_name, sex: doctor.sex, specialty, photoUrl: getMockFileUrl(doctor.photo_key) },
    followUpOfId: row.follow_up_of_id,
    scheduledAt: row.scheduled_at,
    endsAt: row.ends_at,
    type: row.type,
    status: row.status,
    isOverdue: row.status === "booked" && getHospitalDate(row.scheduled_at) < getHospitalDate(new Date()),
    notes: row.notes,
    outcome: row.outcome,
    calendarSync: getCalendarSync(row),
    bookedByName: row.booked_by_id ? findUser(row.booked_by_id).full_name : null,
    bookedAt: row.booked_at,
  };
}

function findRow(appointmentId: number): AppointmentRow {
  const row = getMockDatabase().appointments.find((candidate) => candidate.id === appointmentId);
  if (!row) throw new Error(`No appointment ${appointmentId}`);
  return row;
}

// Two visits of one doctor overlap when each starts before the other ends. Cancelled visits free their time.
function findDoubleBooking(doctorId: number, start: string, end: string, exceptId?: number): DoubleBooking | null {
  const clash = getMockDatabase().appointments.find(
    (row) =>
      row.doctor_id === doctorId &&
      row.status !== "cancelled" &&
      row.id !== exceptId &&
      row.scheduled_at < end &&
      start < row.ends_at,
  );
  return clash ? { busy: { start: getHospitalTime(clash.scheduled_at), end: getHospitalTime(clash.ends_at) } } : null;
}

// Upcoming visits soonest first, past ones latest first.
// Phase 2: GET /appointments?period=&status=&doctor_id=&q=&page=.
export async function getAppointments(filters: AppointmentFilters & { page: number }): Promise<AppointmentsPage> {
  const today = getHospitalDate(new Date());
  const rows = getMockDatabase()
    .appointments.filter((row) => {
      const date = getHospitalDate(row.scheduled_at);
      if (filters.period === "today" && date !== today) return false;
      if (filters.period === "upcoming" && date < today) return false;
      if (filters.period === "past" && date >= today) return false;
      if (filters.status && row.status !== filters.status) return false;
      if (filters.doctorId && row.doctor_id !== filters.doctorId) return false;
      const patient = findUser(row.patient_id);
      return !filters.query || matchesPatientSearch({ id: patient.id, fullName: patient.full_name }, filters.query);
    })
    .sort((first, second) => first.scheduled_at.localeCompare(second.scheduled_at));
  if (filters.period === "past" || filters.period === "all") rows.reverse();

  const totalPages = Math.max(1, Math.ceil(rows.length / APPOINTMENTS_PER_PAGE));
  const page = Math.min(filters.page, totalPages);
  const start = (page - 1) * APPOINTMENTS_PER_PAGE;
  return {
    appointments: rows.slice(start, start + APPOINTMENTS_PER_PAGE).map(toAppointment),
    page,
    totalPages,
    total: rows.length,
    firstIndex: start + 1,
  };
}

// Phase 2: GET /appointments/{id}.
export async function getAppointmentById(appointmentId: number): Promise<Appointment | null> {
  const row = getMockDatabase().appointments.find((candidate) => candidate.id === appointmentId);
  return row ? toAppointment(row) : null;
}

// The follow-ups booked from a visit, soonest first. Phase 2: GET /appointments?follow_up_of_id=.
export async function getFollowUps(appointmentId: number): Promise<Appointment[]> {
  return getMockDatabase()
    .appointments.filter((row) => row.follow_up_of_id === appointmentId)
    .sort((first, second) => first.scheduled_at.localeCompare(second.scheduled_at))
    .map(toAppointment);
}

// One doctor's visits between two dates, both included, soonest first.
// Phase 2: GET /doctors/{id}/appointments?from=&to=.
export async function getDoctorAppointments(doctorId: number, from: string, to: string): Promise<Appointment[]> {
  return getMockDatabase()
    .appointments.filter((row) => {
      const date = getHospitalDate(row.scheduled_at);
      return row.doctor_id === doctorId && date >= from && date <= to;
    })
    .sort((first, second) => first.scheduled_at.localeCompare(second.scheduled_at))
    .map(toAppointment);
}

// When a doctor is taken on one day, without saying by whom. exceptId: the visit being moved.
// Phase 2: GET /doctors/{id}/busy-times?date=.
export async function getBusyTimes(doctorId: number, date: string, exceptId?: number): Promise<BusyTime[]> {
  const visits = await getDoctorAppointments(doctorId, date, date);
  return visits
    .filter((visit) => visit.status !== "cancelled" && visit.id !== exceptId)
    .map((visit) => ({ start: getHospitalTime(visit.scheduledAt), end: getHospitalTime(visit.endsAt) }));
}

// A patient's booked visits from now on, soonest first. For the patient's own screens: the ID comes
// from the session. Phase 2: GET /me/appointments?period=upcoming.
export async function getUpcomingVisits(patientId: number): Promise<Appointment[]> {
  const now = new Date().toISOString();
  return getMockDatabase()
    .appointments.filter((row) => row.patient_id === patientId && row.status === "booked" && row.ends_at > now)
    .sort((first, second) => first.scheduled_at.localeCompare(second.scheduled_at))
    .map(toAppointment);
}

// Phase 2: POST /appointments; 409 when the doctor is already booked then.
export async function bookAppointment(input: AppointmentInput): Promise<{ id: number } | DoubleBooking> {
  const clash = findDoubleBooking(input.doctorId, input.scheduledAt, input.endsAt);
  if (clash) return clash;

  const database = getMockDatabase();
  const id = getNextId(database.appointments);
  const hasCalendar = database.doctors.some((row) => row.user_id === input.doctorId && row.google_calendar_id);
  database.appointments.push({
    id,
    patient_id: input.patientId,
    doctor_id: input.doctorId,
    booked_by_id: (await getCurrentUser())?.id ?? null,
    follow_up_of_id: input.followUpOfId,
    scheduled_at: input.scheduledAt,
    ends_at: input.endsAt,
    type: input.type,
    status: "booked",
    price_paid: null,
    notes: input.notes,
    outcome: null,
    google_event_id: hasCalendar ? `mock-event-${id}` : null, // simulated: nothing is sent to Google
    booked_at: new Date().toISOString(),
  });
  return { id };
}

// Phase 2: PUT /appointments/{id}/schedule; 409 when the doctor is already booked then.
export async function rescheduleAppointment(
  appointmentId: number,
  time: { scheduledAt: string; endsAt: string },
): Promise<DoubleBooking | null> {
  const row = findRow(appointmentId);
  const clash = findDoubleBooking(row.doctor_id, time.scheduledAt, time.endsAt, appointmentId);
  if (clash) return clash;
  row.scheduled_at = time.scheduledAt;
  row.ends_at = time.endsAt;
  return null;
}

// Phase 2: POST /appointments/{id}/complete.
export async function completeAppointment(appointmentId: number, outcome: string): Promise<void> {
  Object.assign(findRow(appointmentId), { status: "completed", outcome });
}

// Phase 2: POST /appointments/{id}/cancel.
export async function cancelAppointment(appointmentId: number): Promise<void> {
  Object.assign(findRow(appointmentId), { status: "cancelled", google_event_id: null });
}

const FREE_DAYS_SHOWN = 5; // a working week, without the Friday
export const SLOT_MINUTES = 30;

// A doctor's free half hours in clinic hours over the next working days.
// Phase 2: GET /doctors/{id}/availability.
export async function getAvailability(doctorId: number): Promise<FreeDay[]> {
  const now = new Date();
  const days: FreeDay[] = [];
  for (let date = getHospitalDate(now); days.length < FREE_DAYS_SHOWN; date = addDays(date, 1)) {
    if (new Date(`${date}T00:00:00Z`).getUTCDay() === 5) continue; // Friday: the clinic is closed
    const times: string[] = [];
    for (let start = toTimestamp(date, "09:00"); start < toTimestamp(date, "15:00"); start = addMinutes(start, SLOT_MINUTES)) {
      const isFree = !findDoubleBooking(doctorId, start, addMinutes(start, SLOT_MINUTES));
      if (isFree && start > now.toISOString()) times.push(getHospitalTime(start));
    }
    days.push({ date, times });
  }
  return days;
}

// The same for several doctors, for the booking form. Phase 2: GET /doctors/availability.
export async function getFreeTimes(doctors: DoctorSummary[]): Promise<DoctorFreeTimes[]> {
  return Promise.all(doctors.map(async (doctor) => ({ doctor, days: await getAvailability(doctor.id) })));
}
