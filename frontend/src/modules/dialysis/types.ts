import type { DoctorCard } from "@/modules/doctors/types";
import type { PatientCard } from "@/modules/patients/types";

// Saturday first, like the hospital's week.
export const DAYS_OF_WEEK = ["saturday", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday"] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const SESSION_STATUSES = ["scheduled", "completed", "missed", "cancelled"] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export type DialysisSchedule = {
  id: number;
  patient: PatientCard;
  doctor: Pick<DoctorCard, "id" | "fullName">; // the API names the doctor only
  days: DayOfWeek[];
  startTime: string; // hospital time, "08:00"
  durationMinutes: number;
  startDate: string;
  endDate: string | null; // null: no end planned
  isActive: boolean;
};

export type ScheduleInput = {
  patientId: number;
  doctorId: number;
  days: DayOfWeek[];
  startTime: string;
  durationMinutes: number;
  startDate: string;
  endDate: string | null;
};

// A schedule made from a doctor's dialysis decision (the API). How long a session takes, the last
// day and the supervising doctor come from the decision.
// The days and time of a schedule made from a doctor's decision: what the staff's form and the
// patient's own form both ask.
export type ScheduleDaysInput = {
  days: DayOfWeek[];
  startTime: string; // hospital time, on the hour or the half hour
  startDate: string;
};

export type DecisionScheduleInput = ScheduleDaysInput & { patientId: number; decisionId: number };

export type DialysisMachine = { id: number; model: string; stationNumber: number | null };

// What is measured before and after the session. Null until it is recorded.
export type SessionReadings = {
  preWeightKg: number | null;
  postWeightKg: number | null;
  preBpSystolic: number | null;
  preBpDiastolic: number | null;
  postBpSystolic: number | null;
  postBpDiastolic: number | null;
  fluidRemovedMl: number | null;
};

export type DialysisSession = SessionReadings & {
  id: number;
  scheduleId: number | null;
  patient: PatientCard | null; // null: the patient's record was deleted (the API keeps the session)
  doctor: Pick<DoctorCard, "id" | "fullName">;
  machine: DialysisMachine | null; // always null on the API, which uses one machine for every session
  sessionDate: string;
  plannedTime: string; // from the schedule
  plannedMinutes: number;
  status: SessionStatus;
  isOverdue: boolean; // still "scheduled" although its day has passed
  startedAt: string | null; // timestamps
  endedAt: string | null;
  notes: string | null;
};

export type SessionInput = SessionReadings & {
  machineId: number | null;
  status: SessionStatus;
  startedAt: string | null;
  endedAt: string | null;
  notes: string | null;
};

// The sessions list's filters, all optional: every session is shown until someone narrows it.
export type SessionListFilters = {
  from: string | null; // first day, included
  to: string | null; // last day, included
  status: SessionStatus | null;
  query: string; // the patient's name or ID
};

export type SessionsPage = {
  sessions: DialysisSession[];
  page: number;
  totalPages: number;
  total: number;
  firstIndex: number;
};
