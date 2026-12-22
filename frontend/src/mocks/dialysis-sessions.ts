import { addDays, getWeekdayName } from "@/lib/dates";
import type { DayOfWeek, DialysisScheduleRow, DialysisSessionRow } from "@/mocks/tables";

type SessionPlan = {
  schedule: DialysisScheduleRow;
  days: DayOfWeek[];
  from: string; // first date to plan
  to: string; // last date to plan
  firstId: number;
};

// One "scheduled" session for each of the schedule's weekdays between two dates.
// The backend will do this when a schedule is saved ("create sessions from the schedule").
export function planSessions({ schedule, days, from, to, firstId }: SessionPlan): DialysisSessionRow[] {
  const lastDate = schedule.end_date && schedule.end_date < to ? schedule.end_date : to;
  const sessions: DialysisSessionRow[] = [];

  for (let date = from > schedule.start_date ? from : schedule.start_date; date <= lastDate; date = addDays(date, 1)) {
    if (!days.includes(getWeekdayName(date).toLowerCase() as DayOfWeek)) continue;
    sessions.push({
      id: firstId + sessions.length,
      schedule_id: schedule.id,
      patient_id: schedule.patient_id,
      doctor_id: schedule.doctor_id,
      machine_id: null,
      session_date: date,
      status: "scheduled",
      started_at: null,
      ended_at: null,
      pre_weight_kg: null,
      post_weight_kg: null,
      pre_bp_systolic: null,
      pre_bp_diastolic: null,
      post_bp_systolic: null,
      post_bp_diastolic: null,
      fluid_removed_ml: null,
      notes: null,
    });
  }
  return sessions;
}
