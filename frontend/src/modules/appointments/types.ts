import type { DoctorSummary } from "@/modules/doctors/types";
import type { PatientWithPhoto } from "@/modules/patients/types";

export const APPOINTMENT_STATUSES = ["booked", "completed", "cancelled"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];
export type AppointmentType = "consultation" | "follow_up";

// One visit, as GET /appointments returns it (AppointmentRead).
export type Appointment = {
  id: number;
  patient: PatientWithPhoto | null; // null: the patient's record was deleted; the visit stays
  doctor: DoctorSummary;
  followUpOfId: number | null; // the original visit
  scheduledAt: string; // timestamp
  endsAt: string;
  type: AppointmentType;
  status: AppointmentStatus;
  isOverdue: boolean; // booked for an earlier day, but nobody wrote the outcome or cancelled it
  notes: string | null;
  outcome: string | null; // set exactly when status is "completed"
  pricePaid: string | null; // EGP, e.g. "350.00"; empty until paid
  bookedAt: string;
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

// One time a doctor is still free (GET /doctors/{id}/free-times). startsAt is sent back as is to book it.
export type FreeSlot = { startsAt: string; endsAt: string };
export type FreeDay = { date: string; slots: FreeSlot[] };

export type DecisionType = "dialysis" | "operation";

// What the doctor decides at the end of a completed visit (POST /appointments/{id}/decisions).
export type DecisionInput =
  | { decisionType: "dialysis"; sessionsPerWeek: number; durationMinutes: number; endDate: string; notes: string | null }
  | { decisionType: "operation"; operationName: string; notes: string | null };

// A saved decision, as reception picks it to plan the treatment (GET /patients/{id}/decisions).
// Dialysis has sessionsPerWeek, durationMinutes and endDate; an operation has operationName.
export type Decision = {
  id: number; // the decision's number
  type: DecisionType;
  doctorName: string;
  decidedAt: string; // timestamp
  sessionsPerWeek: number | null;
  durationMinutes: number | null;
  endDate: string | null; // the last day of dialysis
  operationName: string | null;
  notes: string | null;
};
