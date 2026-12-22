import { apiFetch, readApiError } from "@/lib/api-client";
import { addDays, getHospitalDate } from "@/lib/dates";
import { getMockDatabase } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import { getAllAppointments } from "@/modules/appointments/api";
import type { Appointment } from "@/modules/appointments/types";
import type { Dashboard, TreatmentFigures } from "@/modules/dashboard/types";
import { getDoctors } from "@/modules/doctors/api";
import type { Doctor } from "@/modules/doctors/types";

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

// The API has no count endpoint: a page of one item still says how many there are in all.
async function countItems(path: string): Promise<number> {
  const response = await apiFetch(path);
  if (!response.ok) throw new Error((await readApiError(response)).message);
  return ((await response.json()) as { total: number }).total;
}

async function getCounts(): Promise<{ patients: number; newInquiries: number }> {
  if (isMockMode) {
    const database = getMockDatabase();
    return {
      patients: database.patients.length,
      newInquiries: database.contact_inquiries.filter((inquiry) => inquiry.status === "new").length,
    };
  }
  const [patients, newInquiries] = await Promise.all([
    countItems("/patients?page_size=1"),
    countItems("/contact-inquiries?status=new&page_size=1"),
  ]);
  return { patients, newInquiries };
}

// Dialysis and operations have no endpoints yet, so they are counted in mock mode only.
function getMockTreatment(today: string): { figures: TreatmentFigures; days: Map<string, { sessions: number; operations: number }>; waiting: { sessions: number; operations: number } } {
  const database = getMockDatabase();
  const sessions = database.dialysis_sessions;
  const operations = database.operations.map((row) => ({ ...row, date: getHospitalDate(row.scheduled_at) }));
  const recent = sessions.filter((session) => session.session_date <= today && session.session_date > addDays(today, -RECENT_DAYS));
  const countRecent = (status: string) => recent.filter((session) => session.status === status).length;
  const days = new Map(
    Array.from({ length: DAYS_AHEAD }, (_, index) => addDays(today, index)).map((date) => [
      date,
      {
        sessions: sessions.filter((session) => session.session_date === date && session.status !== "cancelled").length,
        operations: operations.filter((operation) => operation.date === date && operation.status !== "cancelled").length,
      },
    ]),
  );
  return {
    figures: {
      sessionsToday: days.get(today)?.sessions ?? 0,
      activeSchedules: database.dialysis_schedules.filter((schedule) => schedule.is_active).length,
      plannedOperations: operations.filter((operation) => operation.status === "scheduled" && operation.date >= today).length,
      recentSessions: { completed: countRecent("completed"), missed: countRecent("missed"), cancelled: countRecent("cancelled") },
    },
    days,
    waiting: {
      sessions: sessions.filter((session) => session.status === "scheduled" && session.session_date < today).length,
      operations: operations.filter((operation) => operation.status === "scheduled" && operation.date < today).length,
    },
  };
}

// Every doctor with the visits they completed, the ones with none included, most first.
function countByDoctor(completed: Appointment[], doctors: Doctor[]): Dashboard["completedByDoctor"] {
  const rows = new Map(doctors.map((doctor) => [doctor.id, { doctorId: doctor.id, fullName: doctor.fullName, count: 0 }]));
  for (const visit of completed) {
    const row = rows.get(visit.doctor.id) ?? { doctorId: visit.doctor.id, fullName: visit.doctor.fullName, count: 0 };
    rows.set(visit.doctor.id, { ...row, count: row.count + 1 });
  }
  return [...rows.values()].sort((first, second) => second.count - first.count);
}

// Counted here from every visit (GET /appointments), the patients' and new inquiries' totals and
// the doctors (GET /doctors), as the API has no statistics endpoint.
export async function getDashboard(): Promise<Dashboard> {
  const [visits, counts, doctors] = await Promise.all([getAllAppointments(), getCounts(), getDoctors()]);
  const today = getHospitalDate(new Date());
  const treatment = isMockMode ? getMockTreatment(today) : null;

  const dated = visits.map((visit) => ({ ...visit, date: getHospitalDate(visit.scheduledAt) }));
  const isOn = (date: string) => (visit: (typeof dated)[number]) => visit.date === date && visit.status !== "cancelled";
  const completed = dated.filter((visit) => visit.status === "completed");
  const months = getRecentMonths(today);
  const sumFees = (rows: typeof completed) => rows.reduce((sum, visit) => sum + Number(visit.pricePaid ?? 0), 0);

  return {
    today,
    visitsToday: dated.filter(isOn(today)).length,
    weekAhead: Array.from({ length: DAYS_AHEAD }, (_, index) => addDays(today, index)).map((date) => ({
      date,
      visits: dated.filter(isOn(date)).length,
      sessions: treatment?.days.get(date)?.sessions ?? 0,
      operations: treatment?.days.get(date)?.operations ?? 0,
    })),
    waiting: {
      visitsWithoutOutcome: visits.filter((visit) => visit.isOverdue).length,
      sessionsNotRecorded: treatment?.waiting.sessions ?? 0,
      operationsNotRecorded: treatment?.waiting.operations ?? 0,
      newInquiries: counts.newInquiries,
    },
    totals: { patients: counts.patients, doctors: doctors.length },
    appointmentsByStatus: {
      booked: visits.filter((visit) => visit.status === "booked").length,
      completed: completed.length,
      cancelled: visits.filter((visit) => visit.status === "cancelled").length,
    },
    completedByMonth: months.map((month) => ({ month, count: completed.filter((visit) => visit.date.startsWith(month)).length })),
    completedByDoctor: countByDoctor(completed, doctors),
    fees: {
      thisMonth: sumFees(completed.filter((visit) => visit.date.startsWith(months[MONTHS_SHOWN - 1]))),
      lastMonth: sumFees(completed.filter((visit) => visit.date.startsWith(months[MONTHS_SHOWN - 2]))),
      allTime: sumFees(completed),
    },
    treatment: treatment?.figures ?? null,
  };
}
