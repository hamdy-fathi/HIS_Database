import { addDays, getHospitalDate } from "@/lib/dates";
import { findUser, getMockDatabase, getMockFileUrl, getNextId } from "@/mocks/database";
import { planSessions } from "@/mocks/dialysis-sessions";
import type { DialysisScheduleRow, DialysisSessionRow } from "@/mocks/tables";
import {
  DAYS_OF_WEEK,
  type DialysisMachine,
  type DialysisSchedule,
  type DialysisSession,
  type ScheduleInput,
  type SessionInput,
  type SessionPeriod,
  type SessionsPage,
} from "@/modules/dialysis/types";
import type { DoctorSummary } from "@/modules/doctors/types";
import { matchesPatientSearch } from "@/modules/patients/search";
import type { PatientSummary } from "@/modules/patients/types";

const SESSIONS_PER_PAGE = 12;
export const PLANNED_DAYS = 28; // a new schedule's sessions are made four weeks ahead

function getPatient(patientId: number): PatientSummary {
  const user = findUser(patientId);
  return { id: user.id, fullName: user.full_name, sex: user.sex, photoUrl: getMockFileUrl(user.photo_key) };
}

function getDoctor(doctorId: number): DoctorSummary {
  const user = findUser(doctorId);
  const specialty = getMockDatabase().doctors.find((row) => row.user_id === doctorId)?.specialty ?? "";
  return { id: user.id, fullName: user.full_name, sex: user.sex, specialty, photoUrl: getMockFileUrl(user.photo_key) };
}

function toSchedule(row: DialysisScheduleRow): DialysisSchedule {
  const days = getMockDatabase()
    .dialysis_schedule_days.filter((day) => day.schedule_id === row.id)
    .map((day) => day.day_of_week);
  return {
    id: row.id,
    patient: getPatient(row.patient_id),
    doctor: getDoctor(row.doctor_id),
    days: DAYS_OF_WEEK.filter((day) => days.includes(day)),
    startTime: row.start_time,
    durationMinutes: row.duration_minutes,
    startDate: row.start_date,
    endDate: row.end_date,
    isActive: row.is_active,
  };
}

function toSession(row: DialysisSessionRow): DialysisSession {
  const database = getMockDatabase();
  const schedule = database.dialysis_schedules.find((candidate) => candidate.id === row.schedule_id);
  const machine = database.dialysis_machines.find((candidate) => candidate.id === row.machine_id);
  return {
    id: row.id,
    scheduleId: row.schedule_id,
    patient: getPatient(row.patient_id),
    doctor: getDoctor(row.doctor_id),
    machine: machine ? { id: machine.id, model: machine.model, stationNumber: machine.station_number } : null,
    sessionDate: row.session_date,
    plannedTime: schedule?.start_time ?? "08:00",
    plannedMinutes: schedule?.duration_minutes ?? 240,
    status: row.status,
    isOverdue: row.status === "scheduled" && row.session_date < getHospitalDate(new Date()),
    startedAt: row.started_at,
    endedAt: row.ended_at,
    // NUMERIC columns arrive as text ("74.50"), as they will from the API.
    preWeightKg: row.pre_weight_kg === null ? null : Number(row.pre_weight_kg),
    postWeightKg: row.post_weight_kg === null ? null : Number(row.post_weight_kg),
    preBpSystolic: row.pre_bp_systolic,
    preBpDiastolic: row.pre_bp_diastolic,
    postBpSystolic: row.post_bp_systolic,
    postBpDiastolic: row.post_bp_diastolic,
    fluidRemovedMl: row.fluid_removed_ml,
    notes: row.notes,
  };
}

function sortByTime(sessions: DialysisSession[]): DialysisSession[] {
  return sessions.sort((first, second) =>
    `${first.sessionDate} ${first.plannedTime}`.localeCompare(`${second.sessionDate} ${second.plannedTime}`),
  );
}

// Active schedules first. query: the patient's name or ID. Phase 2: GET /dialysis/schedules?q=.
export async function getSchedules(query = ""): Promise<DialysisSchedule[]> {
  return getMockDatabase()
    .dialysis_schedules.filter((row) => matchesPatientSearch(getPatient(row.patient_id), query))
    .map(toSchedule)
    .sort((first, second) => Number(second.isActive) - Number(first.isActive) || second.id - first.id);
}

// Phase 2: GET /dialysis/schedules/{id}.
export async function getScheduleById(scheduleId: number): Promise<DialysisSchedule | null> {
  const row = getMockDatabase().dialysis_schedules.find((candidate) => candidate.id === scheduleId);
  return row ? toSchedule(row) : null;
}

// The schedule a patient is on now, or null. Phase 2: GET /dialysis/schedules?patient_id=&is_active=true.
export async function getActiveSchedule(patientId: number): Promise<DialysisSchedule | null> {
  const row = getMockDatabase().dialysis_schedules.find((candidate) => candidate.patient_id === patientId && candidate.is_active);
  return row ? toSchedule(row) : null;
}

// Phase 2: GET /dialysis/schedules/{id}/sessions.
export async function getScheduleSessions(scheduleId: number): Promise<DialysisSession[]> {
  return sortByTime(
    getMockDatabase()
      .dialysis_sessions.filter((row) => row.schedule_id === scheduleId)
      .map(toSession),
  );
}

type SessionFilters = { period: SessionPeriod; query?: string; page: number }; // query: the patient's name or ID

// Today and upcoming soonest first, past latest first. Phase 2: GET /dialysis/sessions?period=&q=&page=.
export async function getSessions({ period, query = "", page }: SessionFilters): Promise<SessionsPage> {
  const today = getHospitalDate(new Date());
  const sessions = sortByTime(
    getMockDatabase()
      .dialysis_sessions.filter((row) =>
        period === "today" ? row.session_date === today : period === "past" ? row.session_date < today : row.session_date > today,
      )
      .filter((row) => matchesPatientSearch(getPatient(row.patient_id), query))
      .map(toSession),
  );
  if (period === "past") sessions.reverse();

  const totalPages = Math.max(1, Math.ceil(sessions.length / SESSIONS_PER_PAGE));
  const validPage = Math.min(page, totalPages);
  const start = (validPage - 1) * SESSIONS_PER_PAGE;
  return {
    sessions: sessions.slice(start, start + SESSIONS_PER_PAGE),
    page: validPage,
    totalPages,
    total: sessions.length,
    firstIndex: start + 1,
  };
}

// Phase 2: GET /dialysis/sessions/{id}.
export async function getSessionById(sessionId: number): Promise<DialysisSession | null> {
  const row = getMockDatabase().dialysis_sessions.find((candidate) => candidate.id === sessionId);
  return row ? toSession(row) : null;
}

// The last session with readings before a day, to compare new readings with.
// Phase 2: GET /dialysis/sessions?patient_id=&status=completed&before=.
export async function getLastCompletedSession(patientId: number, beforeDate: string): Promise<DialysisSession | null> {
  const sessions = getMockDatabase()
    .dialysis_sessions.filter((row) => row.patient_id === patientId && row.status === "completed" && row.session_date < beforeDate)
    .map(toSession);
  return sortByTime(sessions).at(-1) ?? null;
}

// Machines that can be used now. Phase 2: GET /dialysis/machines?status=available.
export async function getAvailableMachines(): Promise<DialysisMachine[]> {
  return getMockDatabase()
    .dialysis_machines.filter((row) => row.status === "available")
    .map((row) => ({ id: row.id, model: row.model, stationNumber: row.station_number }));
}

// Saves the schedule and makes its sessions for the next four weeks. Phase 2: POST /dialysis/schedules.
export async function createSchedule(input: ScheduleInput): Promise<number> {
  const database = getMockDatabase();
  const schedule: DialysisScheduleRow = {
    id: getNextId(database.dialysis_schedules),
    patient_id: input.patientId,
    doctor_id: input.doctorId,
    start_time: input.startTime,
    duration_minutes: input.durationMinutes,
    start_date: input.startDate,
    end_date: input.endDate,
    is_active: true,
    created_at: new Date().toISOString(),
  };
  database.dialysis_schedules.push(schedule);
  database.dialysis_schedule_days.push(...input.days.map((day) => ({ schedule_id: schedule.id, day_of_week: day })));
  database.dialysis_sessions.push(
    ...planSessions({
      schedule,
      days: input.days,
      from: input.startDate,
      to: addDays(input.startDate, PLANNED_DAYS),
      firstId: getNextId(database.dialysis_sessions),
    }),
  );
  return schedule.id;
}

// Ends a schedule today and cancels the sessions still to come. Today's session stays, so it can
// be recorded. Phase 2: POST /dialysis/schedules/{id}/end.
export async function endSchedule(scheduleId: number): Promise<void> {
  const database = getMockDatabase();
  const schedule = database.dialysis_schedules.find((row) => row.id === scheduleId);
  if (!schedule) return;
  const today = getHospitalDate(new Date());
  schedule.is_active = false;
  schedule.end_date = schedule.start_date > today ? schedule.start_date : today; // never before the start
  for (const session of database.dialysis_sessions) {
    if (session.schedule_id === scheduleId && session.status === "scheduled" && session.session_date > today) {
      session.status = "cancelled";
    }
  }
}

// Phase 2: PUT /dialysis/sessions/{id}.
export async function recordSession(sessionId: number, input: SessionInput): Promise<void> {
  const row = getMockDatabase().dialysis_sessions.find((candidate) => candidate.id === sessionId);
  if (!row) throw new Error(`No dialysis session ${sessionId}`);
  Object.assign(row, {
    machine_id: input.machineId,
    status: input.status,
    started_at: input.startedAt,
    ended_at: input.endedAt,
    pre_weight_kg: input.preWeightKg?.toFixed(2) ?? null,
    post_weight_kg: input.postWeightKg?.toFixed(2) ?? null,
    pre_bp_systolic: input.preBpSystolic,
    pre_bp_diastolic: input.preBpDiastolic,
    post_bp_systolic: input.postBpSystolic,
    post_bp_diastolic: input.postBpDiastolic,
    fluid_removed_ml: input.fluidRemovedMl,
    notes: input.notes,
  } satisfies Partial<DialysisSessionRow>);
}
