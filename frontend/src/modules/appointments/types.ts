import type { DoctorSummary } from "@/modules/doctors/types";
import type { PatientSummary } from "@/modules/patients/types";

export const APPOINTMENT_STATUSES = ["booked", "completed", "cancelled"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export type AppointmentType = "consultation" | "follow_up";

// Where a visit stands in the doctor's Google calendar. Worked out from doctors.google_calendar_id
// and appointments.google_event_id; booking never waits for it.
export type CalendarSync =
  | "created" // the event exists
  | "waiting" // the visit is saved, the event is not there yet
  | "removed" // the visit was cancelled, so its event is gone
  | "not_linked"; // the doctor has no calendar ID

export type Appointment = {
  id: number;
  patient: PatientSummary;
  doctor: DoctorSummary;
  followUpOfId: number | null; // the original visit
  scheduledAt: string; // timestamp
  endsAt: string;
  type: AppointmentType;
  status: AppointmentStatus;
  isOverdue: boolean; // booked for an earlier day, but nobody wrote the outcome or cancelled it
  notes: string | null;
  outcome: string | null; // set exactly when status is "completed"
  calendarSync: CalendarSync;
  bookedByName: string | null;
  bookedAt: string;
};

export type AppointmentInput = {
  patientId: number;
  doctorId: number;
  scheduledAt: string;
  endsAt: string;
  type: AppointmentType;
  notes: string | null;
  followUpOfId: number | null;
};

export type AppointmentPeriod = "today" | "upcoming" | "past" | "all";

export type AppointmentFilters = {
  period: AppointmentPeriod;
  status: AppointmentStatus | null;
  doctorId: number | null;
  query: string; // the patient's name or ID
};

export type AppointmentsPage = {
  appointments: Appointment[];
  page: number;
  totalPages: number;
  total: number;
  firstIndex: number;
};

// The half hours a doctor is still free on one day.
export type FreeDay = { date: string; times: string[] };
export type DoctorFreeTimes = { doctor: DoctorSummary; days: FreeDay[] };

// A time a doctor is taken. No patient in it, so it may be shown to anyone.
export type BusyTime = { start: string; end: string }; // hospital times, "10:00"
