import { io } from "next/cache";
import { cache } from "react";
import { addDays, addMinutes, getHospitalDate, toTimestamp, toUtc } from "@/lib/dates";
import { apiFetch, readApiError, toApiPhotoUrl } from "@/lib/api-client";
import { getMockDatabase, getMockFileUrl, getNextId } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import type { AppointmentRow } from "@/mocks/tables";
import type {
  Appointment,
  AppointmentFilters,
  AppointmentsPage,
  AppointmentStatus,
  AppointmentType,
  DecisionInput,
  FreeDay,
  FreeSlot,
} from "@/modules/appointments/types";
import { getCurrentUser } from "@/modules/auth/api";
import { matchesPatientSearch } from "@/modules/patients/search";

export const APPOINTMENTS_PER_PAGE = 12;
export const VISIT_MINUTES = 30; // the API fixes every visit's length (VISIT_LENGTH_MINUTES)
export const MAX_BOOKING_DAYS_AHEAD = 365; // the API refuses a later day (MAX_BOOKING_DAYS_AHEAD)

// The API's visit (AppointmentRead in backend/app/schemas/patient_history.py).
type AppointmentRead = {
  id: number;
  type: AppointmentType;
  status: AppointmentStatus;
  doctor_id: number;
  doctor_name: string;
  patient_id: number | null;
  patient_name: string | null;
  patient_photo_url: string | null; // a path on the API (mock mode: the made-up file's URL)
  scheduled_at: string;
  ends_at: string;
  follow_up_of_id: number | null;
  outcome: string | null;
  notes: string | null;
  price_paid: string | null;
  booked_at: string;
};

// The filters every visit list of the API takes. Dates are hospital dates, both days included.
type VisitQuery = {
  from?: string;
  to?: string;
  doctorId?: number;
  patientId?: number;
  statuses?: AppointmentStatus[];
};

// What a refused change says: the HTTP status, one sentence, and the API's field messages (422).
export type VisitError = { status: number; message: string; fieldErrors: Record<string, string> };
// decisionId: a saved decision's own number, which reception needs to plan its dialysis.
export type VisitResult = { visitId: number; decisionId?: number; error: null } | { visitId: null; error: VisitError };

function toAppointments(visits: AppointmentRead[]): Appointment[] {
  const today = getHospitalDate(new Date());
  return visits.map((visit) => ({
    id: visit.id,
    patient:
      visit.patient_id === null
        ? null
        : {
            id: visit.patient_id,
            fullName: visit.patient_name ?? "",
            photoUrl: isMockMode ? visit.patient_photo_url : toApiPhotoUrl(visit.patient_photo_url),
          },
    doctor: { id: visit.doctor_id, fullName: visit.doctor_name },
    followUpOfId: visit.follow_up_of_id,
    scheduledAt: toUtc(visit.scheduled_at),
    endsAt: toUtc(visit.ends_at),
    type: visit.type,
    status: visit.status,
    isOverdue: visit.status === "booked" && getHospitalDate(visit.scheduled_at) < today,
    notes: visit.notes,
    outcome: visit.outcome,
    pricePaid: visit.price_paid,
    bookedAt: toUtc(visit.booked_at),
  }));
}

function toQueryString({ from, to, doctorId, patientId, statuses = [] }: VisitQuery): string {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (doctorId) params.set("doctor_id", String(doctorId));
  if (patientId) params.set("patient_id", String(patientId));
  for (const status of statuses) params.append("status", status);
  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

async function readVisitList(path: string): Promise<AppointmentRead[]> {
  const response = await apiFetch(path);
  if (!response.ok) throw new Error((await readApiError(response)).message);
  return response.json();
}

// cache(): the visit page asks for the whole list for the visit, its original visit and its follow-ups.
const fetchVisits = cache((queryString: string) => readVisitList(`/appointments${queryString}`));

// Soonest first. The API gives a patient only their own visits and a doctor only theirs.
async function listVisits(query: VisitQuery): Promise<Appointment[]> {
  if (isMockMode) return toAppointments(await listMockVisits(query));
  return toAppointments(await fetchVisits(toQueryString(query)));
}

// Upcoming visits soonest first, past ones latest first. The API has no paging or name search,
// so both happen here over the list it returns.
export async function getAppointments(filters: AppointmentFilters & { page: number }): Promise<AppointmentsPage> {
  const today = getHospitalDate(new Date());
  const range: Record<AppointmentFilters["period"], VisitQuery> = {
    today: { from: today, to: today },
    upcoming: { from: today },
    past: { to: addDays(today, -1) },
    all: {},
  };
  const visits = (
    await listVisits({
      ...range[filters.period],
      doctorId: filters.doctorId ?? undefined,
      statuses: filters.status ? [filters.status] : [],
    })
  ).filter((visit) => !filters.query || (visit.patient !== null && matchesPatientSearch(visit.patient, filters.query)));
  if (filters.period === "past" || filters.period === "all") visits.reverse();

  const totalPages = Math.max(1, Math.ceil(visits.length / APPOINTMENTS_PER_PAGE));
  const page = Math.min(filters.page, totalPages);
  const start = (page - 1) * APPOINTMENTS_PER_PAGE;
  return {
    appointments: visits.slice(start, start + APPOINTMENTS_PER_PAGE),
    page,
    totalPages,
    total: visits.length,
    firstIndex: start + 1,
  };
}

// Every visit this person may see, soonest first: the dashboard counts them.
export async function getAllAppointments(): Promise<Appointment[]> {
  return listVisits({});
}

// The API has no GET /appointments/{id}: the visit is found in the list this person may see.
export async function getAppointmentById(appointmentId: number): Promise<Appointment | null> {
  return (await listVisits({})).find((visit) => visit.id === appointmentId) ?? null;
}

// The follow-ups booked from a visit, soonest first.
export async function getFollowUps(appointmentId: number): Promise<Appointment[]> {
  return (await listVisits({})).filter((visit) => visit.followUpOfId === appointmentId);
}

// One doctor's visits between two dates, both included, soonest first. A doctor reads their own
// (GET /doctors/me/appointments), reception and the admin anyone's (GET /doctors/{id}/appointments).
export async function getDoctorAppointments(doctorId: number, from: string, to: string): Promise<Appointment[]> {
  if (isMockMode) return listVisits({ doctorId, from, to });

  const user = await getCurrentUser();
  const owner = user?.role === "doctor" ? "me" : doctorId;
  return toAppointments(await readVisitList(`/doctors/${owner}/appointments${toQueryString({ from, to })}`));
}

// The signed-in patient's booked visits from now on, soonest first.
export async function getUpcomingVisits(): Promise<Appointment[]> {
  await io(); // "now" belongs to this request, not to a prerender
  const now = new Date().toISOString();
  const visits = await listVisits({ from: getHospitalDate(now), statuses: ["booked"] });
  return visits.filter((visit) => visit.endsAt > now);
}

// The times a doctor is free on one day; the past ones are already left out.
async function getFreeSlots(doctorId: number, date: string): Promise<FreeSlot[]> {
  if (isMockMode) return getMockFreeSlots(doctorId, date);

  const response = await apiFetch(`/doctors/${doctorId}/free-times?date=${date}`);
  if (response.status === 404 || response.status === 422) return []; // no such doctor, or too far ahead
  if (!response.ok) throw new Error((await readApiError(response)).message);
  const slots: { starts_at: string; ends_at: string }[] = await response.json();
  return slots.map((slot) => ({ startsAt: toUtc(slot.starts_at), endsAt: toUtc(slot.ends_at) }));
}

// A doctor's free times on `count` days from `firstDay`, without the days too far ahead to book.
export async function getFreeDays(doctorId: number, firstDay: string, count: number): Promise<FreeDay[]> {
  const lastDay = addDays(getHospitalDate(new Date()), MAX_BOOKING_DAYS_AHEAD);
  const dates = Array.from({ length: count }, (_, index) => addDays(firstDay, index)).filter((date) => date <= lastDay);
  return Promise.all(dates.map(async (date) => ({ date, slots: await getFreeSlots(doctorId, date) })));
}

// ---------- changes ----------

// Every change answers with the visit, or with a decision and its appointment_id: the visit is where to go next.
async function sendVisitRequest(path: string, method: "POST" | "PATCH", body?: object): Promise<VisitResult> {
  const response = await apiFetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) return { visitId: null, error: { status: response.status, ...(await readApiError(response)) } };
  const saved: { id: number; appointment_id?: number } = await response.json();
  if (saved.appointment_id === undefined) return { visitId: saved.id, error: null };
  return { visitId: saved.appointment_id, decisionId: saved.id, error: null };
}

// A consultation in one of the doctor's free times. patientId: reception names the patient;
// null when a patient books for themselves (the API takes them from the session).
export async function bookAppointment(input: {
  doctorId: number;
  scheduledAt: string;
  patientId: number | null;
  notes: string | null;
}): Promise<VisitResult> {
  if (isMockMode) return bookMockVisit(input);
  return sendVisitRequest("/appointments", "POST", {
    doctor_id: input.doctorId,
    scheduled_at: input.scheduledAt,
    ...(input.patientId ? { patient_id: input.patientId } : {}),
    notes: input.notes,
  });
}

export async function rescheduleAppointment(appointmentId: number, scheduledAt: string): Promise<VisitResult> {
  if (isMockMode) return changeMockVisit(appointmentId, scheduledAt);
  return sendVisitRequest(`/appointments/${appointmentId}/reschedule`, "PATCH", { scheduled_at: scheduledAt });
}

export async function cancelAppointment(appointmentId: number): Promise<VisitResult> {
  if (isMockMode) return changeMockVisit(appointmentId, null);
  return sendVisitRequest(`/appointments/${appointmentId}/cancel`, "POST");
}

export async function completeAppointment(
  appointmentId: number,
  input: { outcome: string; pricePaid: string | null; notes: string | null },
): Promise<VisitResult> {
  if (isMockMode) return completeMockVisit(appointmentId, input);
  return sendVisitRequest(`/appointments/${appointmentId}/complete`, "POST", {
    outcome: input.outcome,
    price_paid: input.pricePaid,
    notes: input.notes,
  });
}

// The doctor books the next visit of a completed one, with themselves.
export async function bookFollowUp(
  appointmentId: number,
  input: { scheduledAt: string; notes: string | null },
): Promise<VisitResult> {
  if (isMockMode) return bookMockFollowUp(appointmentId, input);
  return sendVisitRequest(`/appointments/${appointmentId}/follow-ups`, "POST", {
    scheduled_at: input.scheduledAt,
    notes: input.notes,
  });
}

// Only the real API keeps decisions; the screen is hidden in mock mode (decideTreatment).
export async function addDecision(appointmentId: number, input: DecisionInput): Promise<VisitResult> {
  if (isMockMode) throw new Error("Decisions need the real API.");
  const body =
    input.decisionType === "dialysis"
      ? {
          decision_type: "dialysis",
          sessions_per_week: input.sessionsPerWeek,
          duration_minutes: input.durationMinutes,
          end_date: input.endDate,
          notes: input.notes,
        }
      : { decision_type: "operation", operation_name: input.operationName, notes: input.notes };
  return sendVisitRequest(`/appointments/${appointmentId}/decisions`, "POST", body);
}

// ---------- mock mode: the same rules on the made-up rows ----------

function toMockRead(row: AppointmentRow): AppointmentRead {
  const users = getMockDatabase().users;
  return {
    ...row,
    doctor_name: users.find((user) => user.id === row.doctor_id)?.full_name ?? "",
    patient_id: users.some((user) => user.id === row.patient_id) ? row.patient_id : null,
    patient_name: users.find((user) => user.id === row.patient_id)?.full_name ?? null,
    patient_photo_url: getMockFileUrl(users.find((user) => user.id === row.patient_id)?.photo_key ?? null),
  };
}

async function listMockVisits(query: VisitQuery): Promise<AppointmentRead[]> {
  const user = await getCurrentUser();
  const patientId = user?.role === "patient" ? user.id : query.patientId;
  const doctorId = user?.role === "doctor" ? user.id : query.doctorId;
  return getMockDatabase()
    .appointments.filter((row) => {
      const date = getHospitalDate(row.scheduled_at);
      return (
        (!query.from || date >= query.from) &&
        (!query.to || date <= query.to) &&
        (!doctorId || row.doctor_id === doctorId) &&
        (!patientId || row.patient_id === patientId) &&
        (!query.statuses?.length || query.statuses.includes(row.status))
      );
    })
    .sort((first, second) => first.scheduled_at.localeCompare(second.scheduled_at))
    .map(toMockRead);
}

// Clinic hours 09:00 to 15:00, closed on Fridays. exceptId: the visit being moved.
function getMockFreeSlots(doctorId: number, date: string, exceptId?: number): FreeSlot[] {
  if (new Date(`${date}T00:00:00Z`).getUTCDay() === 5) return [];
  const now = new Date().toISOString();
  const busy = getMockDatabase().appointments.filter(
    (row) => row.doctor_id === doctorId && row.status !== "cancelled" && row.id !== exceptId,
  );
  const slots: FreeSlot[] = [];
  for (let start = toTimestamp(date, "09:00"); start < toTimestamp(date, "15:00"); start = addMinutes(start, VISIT_MINUTES)) {
    const end = addMinutes(start, VISIT_MINUTES);
    if (start > now && !busy.some((row) => row.scheduled_at < end && start < row.ends_at)) slots.push({ startsAt: start, endsAt: end });
  }
  return slots;
}

function refuse(status: number, message: string): VisitResult {
  return { visitId: null, error: { status, message, fieldErrors: {} } };
}

function isMockSlotFree(doctorId: number, scheduledAt: string, exceptId?: number): boolean {
  const moment = new Date(scheduledAt).getTime();
  return getMockFreeSlots(doctorId, getHospitalDate(scheduledAt), exceptId).some(
    (slot) => new Date(slot.startsAt).getTime() === moment,
  );
}

const SLOT_NOT_FREE = "This time is not free. Choose one of the doctor's free times.";

async function addMockVisit(row: Omit<AppointmentRow, "id" | "ends_at" | "status" | "booked_at" | "booked_by_id" | "price_paid" | "outcome" | "google_event_id">): Promise<VisitResult> {
  if (!isMockSlotFree(row.doctor_id, row.scheduled_at)) return refuse(409, SLOT_NOT_FREE);
  const database = getMockDatabase();
  const id = getNextId(database.appointments);
  database.appointments.push({
    ...row,
    id,
    scheduled_at: new Date(row.scheduled_at).toISOString(),
    ends_at: addMinutes(row.scheduled_at, VISIT_MINUTES),
    status: "booked",
    booked_by_id: (await getCurrentUser())?.id ?? null,
    price_paid: null,
    outcome: null,
    google_event_id: null,
    booked_at: new Date().toISOString(),
  });
  return { visitId: id, error: null };
}

async function bookMockVisit(input: Parameters<typeof bookAppointment>[0]): Promise<VisitResult> {
  const patientId = input.patientId ?? (await getCurrentUser())?.id;
  if (!patientId) return refuse(404, "Patient not found");
  return addMockVisit({
    patient_id: patientId,
    doctor_id: input.doctorId,
    follow_up_of_id: null,
    scheduled_at: input.scheduledAt,
    type: "consultation",
    notes: input.notes,
  });
}

// Moves the visit to `scheduledAt`, or cancels it when that is null.
function changeMockVisit(appointmentId: number, scheduledAt: string | null): VisitResult {
  const row = getMockDatabase().appointments.find((candidate) => candidate.id === appointmentId);
  if (!row) return refuse(404, "Appointment not found");
  if (row.status !== "booked") return refuse(409, "Only a booked visit can be changed");
  if (row.scheduled_at <= new Date().toISOString()) return refuse(409, "This visit has already started");
  if (scheduledAt === null) {
    row.status = "cancelled";
  } else {
    if (!isMockSlotFree(row.doctor_id, scheduledAt, row.id)) return refuse(409, SLOT_NOT_FREE);
    row.scheduled_at = new Date(scheduledAt).toISOString();
    row.ends_at = addMinutes(scheduledAt, VISIT_MINUTES);
  }
  return { visitId: row.id, error: null };
}

function completeMockVisit(appointmentId: number, input: Parameters<typeof completeAppointment>[1]): VisitResult {
  const row = getMockDatabase().appointments.find((candidate) => candidate.id === appointmentId);
  if (!row) return refuse(404, "Appointment not found");
  if (row.status !== "booked") return refuse(409, "Only a booked visit can be completed");
  Object.assign(row, { status: "completed", outcome: input.outcome, price_paid: input.pricePaid, notes: input.notes ?? row.notes });
  return { visitId: row.id, error: null };
}

async function bookMockFollowUp(appointmentId: number, input: Parameters<typeof bookFollowUp>[1]): Promise<VisitResult> {
  const original = getMockDatabase().appointments.find((candidate) => candidate.id === appointmentId);
  if (!original) return refuse(404, "Appointment not found");
  if (original.status !== "completed") return refuse(409, "A follow-up needs a completed visit");
  return addMockVisit({
    patient_id: original.patient_id,
    doctor_id: original.doctor_id,
    follow_up_of_id: original.id,
    scheduled_at: input.scheduledAt,
    type: "follow_up",
    notes: input.notes,
  });
}
