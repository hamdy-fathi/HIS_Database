import { cache } from "react";
import { apiFetch, fetchEveryPage, readApiError, sendApiChange, type ApiRefusal } from "@/lib/api-client";
import { addDays, getHospitalDate, getHospitalTime, getMinutesBetween, toUtc } from "@/lib/dates";
import { findUser, getMockDatabase, getMockFileUrl, getNextId } from "@/mocks/database";
import { planSessions } from "@/mocks/dialysis-sessions";
import { isMockMode } from "@/mocks/mode";
import type { DialysisScheduleRow, DialysisSessionRow } from "@/mocks/tables";
import {
  DAYS_OF_WEEK,
  type DecisionScheduleInput,
  type DialysisMachine,
  type DialysisSchedule,
  type DialysisSession,
  type ScheduleInput,
  type SessionInput,
  type SessionPeriod,
  type SessionsPage,
} from "@/modules/dialysis/types";
import type { DoctorCard } from "@/modules/doctors/types";
import { getPatientById } from "@/modules/patients/api";
import { matchesPatientSearch } from "@/modules/patients/search";
import type { PatientCard } from "@/modules/patients/types";

// On the API: every session on one day, making a schedule from a doctor's decision, ending it, and
// recording a session, and one patient's sessions (their last one). It has no list or GET of
// schedules, no GET of one session and no machines: those functions are mock mode only, and their
// screens are hidden on the API (auth/permissions.ts).

// The API's session (DialysisSessionRead in backend/app/schemas/patient_history.py).
type DialysisSessionRead = {
  id: number;
  schedule_id: number | null; // null: an emergency session
  patient_id: number | null; // null: the patient's record was deleted
  patient_name: string | null;
  session_date: string;
  status: DialysisSession["status"];
  doctor_id: number;
  doctor_name: string;
  machine_id: number | null;
  started_at: string | null; // the booked start until the session is recorded, then the real one
  ended_at: string | null;
  pre_weight_kg: string | null; // a decimal sent as text
  post_weight_kg: string | null;
  pre_bp_systolic: number | null;
  pre_bp_diastolic: number | null;
  post_bp_systolic: number | null;
  post_bp_diastolic: number | null;
  fluid_removed_ml: number | null;
  notes: string | null;
};

const SESSIONS_PER_PAGE = 12;
export const PLANNED_DAYS = 28; // a new schedule's sessions are made four weeks ahead

function getPatient(patientId: number): PatientCard {
  const user = findUser(patientId);
  return { id: user.id, fullName: user.full_name, sex: user.sex, photoUrl: getMockFileUrl(user.photo_key) };
}

function getDoctor(doctorId: number): DoctorCard {
  const user = findUser(doctorId);
  const specialty = getMockDatabase().doctors.find((row) => row.user_id === doctorId)?.specialty ?? "";
  return { id: user.id, fullName: user.full_name, specialty, photoUrl: getMockFileUrl(user.photo_key) };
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

// The day list names the patient only. Their photo, and their sex for how the treatment room draws
// them, come from each record.
async function getPatientCards(patientIds: number[]): Promise<Map<number, PatientCard>> {
  const patients = await Promise.all([...new Set(patientIds)].map(getPatientById));
  return new Map(
    patients
      .filter((patient) => patient !== null)
      .map((patient) => [patient.id, { id: patient.id, fullName: patient.fullName, sex: patient.sex, photoUrl: patient.photoUrl }]),
  );
}

function toApiSession(row: DialysisSessionRead, patients: Map<number, PatientCard>, today: string): DialysisSession {
  const isRecorded = row.status === "completed";
  return {
    id: row.id,
    scheduleId: row.schedule_id,
    patient: row.patient_id === null ? null : (patients.get(row.patient_id) ?? null),
    doctor: { id: row.doctor_id, fullName: row.doctor_name },
    machine: null,
    sessionDate: row.session_date,
    plannedTime: row.started_at ? getHospitalTime(row.started_at) : "",
    plannedMinutes: row.started_at && row.ended_at ? getMinutesBetween(row.started_at, row.ended_at) : 0,
    status: row.status,
    isOverdue: row.status === "scheduled" && row.session_date < today,
    // Until it is recorded the API's times are the booked ones; here they mean what really happened.
    startedAt: isRecorded && row.started_at ? toUtc(row.started_at) : null,
    endedAt: isRecorded && row.ended_at ? toUtc(row.ended_at) : null,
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

// Every session on one hospital date, by start time: GET /dialysis-sessions?date=. cache(): the
// treatment room in the header and the page under it ask for the same day.
export const getDaySessions = cache(async (date: string): Promise<DialysisSession[]> => {
  if (isMockMode) {
    return sortByTime(getMockDatabase().dialysis_sessions.filter((row) => row.session_date === date).map(toSession));
  }

  const response = await apiFetch(`/dialysis-sessions?date=${date}`);
  if (response.status === 422) return []; // a day too far ahead
  if (!response.ok) throw new Error((await readApiError(response)).message);
  const rows: DialysisSessionRead[] = await response.json();
  const patients = await getPatientCards(rows.flatMap((row) => (row.patient_id === null ? [] : [row.patient_id])));
  const today = getHospitalDate(new Date());
  return rows.map((row) => toApiSession(row, patients, today));
});

// The API has no GET for one session: it is found in its day's list (sessionDate, from the URL).
export async function getSessionById(sessionId: number, sessionDate: string | null): Promise<DialysisSession | null> {
  if (isMockMode) {
    const row = getMockDatabase().dialysis_sessions.find((candidate) => candidate.id === sessionId);
    return row ? toSession(row) : null;
  }

  if (!sessionDate) return null;
  return (await getDaySessions(sessionDate)).find((session) => session.id === sessionId) ?? null;
}

// The last session with readings before a day, to compare new readings with. The API: the patient's
// sessions (GET /patients/{id}/dialysis-sessions).
export async function getLastCompletedSession(patient: PatientCard, beforeDate: string): Promise<DialysisSession | null> {
  if (isMockMode) {
    const sessions = getMockDatabase()
      .dialysis_sessions.filter((row) => row.patient_id === patient.id && row.status === "completed" && row.session_date < beforeDate)
      .map(toSession);
    return sortByTime(sessions).at(-1) ?? null;
  }

  const rows = await fetchEveryPage<DialysisSessionRead>(`/patients/${patient.id}/dialysis-sessions`);
  const last = rows
    .filter((row) => row.status === "completed" && row.session_date < beforeDate)
    .sort((first, second) => first.session_date.localeCompare(second.session_date))
    .at(-1);
  return last ? toApiSession(last, new Map([[patient.id, patient]]), getHospitalDate(new Date())) : null;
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

// Reception or the admin picks the days of a doctor's dialysis decision; the API makes every session
// until the decision's last day: POST /dialysis-schedules. Answers with the first session's date.
export async function createScheduleFromDecision(
  input: DecisionScheduleInput,
): Promise<{ firstDate: string; error: null } | { firstDate: null; error: ApiRefusal }> {
  if (isMockMode) throw new Error("Schedules from a decision need the real API."); // mock mode uses createSchedule

  const { saved, error } = await sendApiChange<{ sessions: DialysisSessionRead[] }>("/dialysis-schedules", {
    decision_id: input.decisionId,
    patient_id: input.patientId,
    days_of_week: input.days,
    start_time: input.startTime,
    start_date: input.startDate,
  });
  if (error) return { firstDate: null, error };
  return { firstDate: saved.sessions[0]?.session_date ?? input.startDate, error: null };
}

// Ends a schedule today and cancels the sessions still to come. Today's session stays, so it can
// be recorded. POST /dialysis-schedules/{id}/end: the API cancels the sessions that have not started.
// A doctor may end only the schedules they supervise (403).
export async function endSchedule(scheduleId: number): Promise<ApiRefusal | null> {
  if (!isMockMode) return (await sendApiChange(`/dialysis-schedules/${scheduleId}/end`)).error;

  const database = getMockDatabase();
  const schedule = database.dialysis_schedules.find((row) => row.id === scheduleId);
  if (!schedule) return null;
  const today = getHospitalDate(new Date());
  schedule.is_active = false;
  schedule.end_date = schedule.start_date > today ? schedule.start_date : today; // never before the start
  for (const session of database.dialysis_sessions) {
    if (session.schedule_id === scheduleId && session.status === "scheduled" && session.session_date > today) {
      session.status = "cancelled";
    }
  }
  return null;
}

// What happened at a session. The API changes only a scheduled session, with one endpoint for each
// result: complete (once it has started, with the readings), missed (once it has started) or cancel
// (before it starts). The machine is the API's own.
export async function recordSession(sessionId: number, input: SessionInput): Promise<ApiRefusal | null> {
  if (!isMockMode) {
    const path = `/dialysis-sessions/${sessionId}`;
    if (input.status === "missed") return (await sendApiChange(`${path}/missed`)).error;
    if (input.status === "cancelled") return (await sendApiChange(`${path}/cancel`)).error;
    if (input.status !== "completed") return null; // still scheduled: nothing to send
    const { error } = await sendApiChange(`${path}/complete`, {
      started_at: input.startedAt,
      ended_at: input.endedAt,
      pre_weight_kg: input.preWeightKg,
      post_weight_kg: input.postWeightKg,
      pre_bp_systolic: input.preBpSystolic,
      pre_bp_diastolic: input.preBpDiastolic,
      post_bp_systolic: input.postBpSystolic,
      post_bp_diastolic: input.postBpDiastolic,
      fluid_removed_ml: input.fluidRemovedMl,
      notes: input.notes,
    });
    return error;
  }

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
  return null;
}
