import type { DoctorSummary } from "@/modules/doctors/types";
import type { PatientSummary } from "@/modules/patients/types";

// Saturday first, like the hospital's week.
export const DAYS_OF_WEEK = ["saturday", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday"] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const SESSION_STATUSES = ["scheduled", "completed", "missed", "cancelled"] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export type DialysisSchedule = {
  id: number;
  patient: PatientSummary;
  doctor: DoctorSummary;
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
  patient: PatientSummary;
  doctor: DoctorSummary;
  machine: DialysisMachine | null;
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

export type SessionPeriod = "today" | "upcoming" | "past";

export type SessionsPage = {
  sessions: DialysisSession[];
  page: number;
  totalPages: number;
  total: number;
  firstIndex: number;
};
