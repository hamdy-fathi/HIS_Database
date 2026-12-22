import type { AppointmentStatus } from "@/modules/appointments/types";
import type { SessionStatus } from "@/modules/dialysis/types";

// The admin's figures. Every one is counted from the same records the other screens show.
export type Dashboard = {
  today: { date: string; visits: number; sessions: number };
  // What is booked today and on the six days after it, cancelled ones left out.
  weekAhead: { date: string; visits: number; sessions: number; operations: number }[];
  // Things nobody has finished: each leads to the list where it can be done.
  waiting: { visitsWithoutOutcome: number; sessionsNotRecorded: number; operationsNotRecorded: number; newInquiries: number };
  totals: { patients: number; activeSchedules: number; plannedOperations: number };
  appointmentsByStatus: Record<AppointmentStatus, number>;
  completedByMonth: { month: string; count: number }[]; // "2026-12", oldest first, the current month last
  completedByDoctor: { doctorId: number; fullName: string; count: number }[]; // most first
  recentSessions: Record<Exclude<SessionStatus, "scheduled">, number>; // the last 30 days
};
