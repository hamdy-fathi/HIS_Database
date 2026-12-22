import type { AppointmentStatus } from "@/modules/appointments/types";
import type { SessionStatus } from "@/modules/dialysis/types";

// The admin's figures. Every one is counted from the same records the other screens show.
export type Dashboard = {
  today: string;
  visitsToday: number; // booked and completed, not the cancelled ones
  // What is booked today and on the six days after it, cancelled ones left out.
  // Sessions and operations are counted in mock mode only (the API has no endpoints for them yet).
  weekAhead: { date: string; visits: number; sessions: number; operations: number }[];
  // Things nobody has finished: each leads to the list where it can be done.
  waiting: { visitsWithoutOutcome: number; sessionsNotRecorded: number; operationsNotRecorded: number; newInquiries: number };
  totals: { patients: number; doctors: number };
  appointmentsByStatus: Record<AppointmentStatus, number>;
  completedByMonth: { month: string; count: number }[]; // "2026-12", oldest first, the current month last
  completedByDoctor: { doctorId: number; fullName: string; count: number }[]; // most first
  fees: { thisMonth: number; lastMonth: number; allTime: number }; // EGP paid for completed visits
  treatment: TreatmentFigures | null; // dialysis and operations: mock mode only
};

export type TreatmentFigures = {
  sessionsToday: number;
  activeSchedules: number;
  plannedOperations: number; // from today on
  recentSessions: Record<Exclude<SessionStatus, "scheduled">, number>; // the last 30 days
};
