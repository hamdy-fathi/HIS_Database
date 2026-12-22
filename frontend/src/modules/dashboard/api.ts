import { addDays, getHospitalDate } from "@/lib/dates";
import { findUser, getMockDatabase } from "@/mocks/database";
import type { Dashboard } from "@/modules/dashboard/types";

const MONTHS_SHOWN = 6;
const RECENT_DAYS = 30;
const DAYS_AHEAD = 7;

// "2026-12" and the five months before it, oldest first.
function getRecentMonths(today: string): string[] {
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: MONTHS_SHOWN }, (_, index) =>
    new Date(Date.UTC(year, month - MONTHS_SHOWN + index, 1)).toISOString().slice(0, 7),
  );
}

// Phase 2: GET /dashboard, where these become COUNT(*) … GROUP BY queries.
export async function getDashboard(): Promise<Dashboard> {
  const database = getMockDatabase();
  const today = getHospitalDate(new Date());
  const count = <Row>(rows: Row[], matches: (row: Row) => boolean) => rows.filter(matches).length;

  const visits = database.appointments.map((row) => ({ ...row, date: getHospitalDate(row.scheduled_at) }));
  const operations = database.operations.map((row) => ({ ...row, date: getHospitalDate(row.scheduled_at) }));
  const sessions = database.dialysis_sessions;
  const months = getRecentMonths(today);
  const completed = visits.filter((visit) => visit.status === "completed");
  const recentSessions = sessions.filter((session) => session.session_date <= today && session.session_date > addDays(today, -RECENT_DAYS));

  return {
    today: {
      date: today,
      visits: count(visits, (visit) => visit.date === today && visit.status !== "cancelled"),
      sessions: count(sessions, (session) => session.session_date === today && session.status !== "cancelled"),
    },
    weekAhead: Array.from({ length: DAYS_AHEAD }, (_, index) => addDays(today, index)).map((date) => ({
      date,
      visits: count(visits, (visit) => visit.date === date && visit.status !== "cancelled"),
      sessions: count(sessions, (session) => session.session_date === date && session.status !== "cancelled"),
      operations: count(operations, (operation) => operation.date === date && operation.status !== "cancelled"),
    })),
    waiting: {
      visitsWithoutOutcome: count(visits, (visit) => visit.status === "booked" && visit.date < today),
      sessionsNotRecorded: count(sessions, (session) => session.status === "scheduled" && session.session_date < today),
      operationsNotRecorded: count(operations, (operation) => operation.status === "scheduled" && operation.date < today),
      newInquiries: count(database.contact_inquiries, (inquiry) => inquiry.status === "new"),
    },
    totals: {
      patients: database.patients.length,
      activeSchedules: count(database.dialysis_schedules, (schedule) => schedule.is_active),
      plannedOperations: count(operations, (operation) => operation.status === "scheduled" && operation.date >= today),
    },
    appointmentsByStatus: {
      booked: count(visits, (visit) => visit.status === "booked"),
      completed: completed.length,
      cancelled: count(visits, (visit) => visit.status === "cancelled"),
    },
    completedByMonth: months.map((month) => ({ month, count: count(completed, (visit) => visit.date.startsWith(month)) })),
    completedByDoctor: database.doctors
      .map((doctor) => ({
        doctorId: doctor.user_id,
        fullName: findUser(doctor.user_id).full_name,
        count: count(completed, (visit) => visit.doctor_id === doctor.user_id),
      }))
      .sort((first, second) => second.count - first.count),
    recentSessions: {
      completed: count(recentSessions, (session) => session.status === "completed"),
      missed: count(recentSessions, (session) => session.status === "missed"),
      cancelled: count(recentSessions, (session) => session.status === "cancelled"),
    },
  };
}
