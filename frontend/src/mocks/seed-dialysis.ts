import { addDays, addMinutes, toTimestamp } from "@/lib/dates";
import { planSessions } from "@/mocks/dialysis-sessions";
import { createRandom } from "@/mocks/random";
import type { DayOfWeek, DialysisScheduleRow, DialysisSessionRow, MockDatabase } from "@/mocks/tables";

const FIRST_PATTERN: DayOfWeek[] = ["saturday", "monday", "wednesday"];
const SECOND_PATTERN: DayOfWeek[] = ["sunday", "tuesday", "thursday"];

type ScheduleSeed = { patientId: number; days: DayOfWeek[]; startTime: string; weight: number; startedDaysAgo: number; endedDaysAgo?: number };

// Four chairs on each pattern, so the treatment room has people in it every day except Friday.
const SCHEDULES: ScheduleSeed[] = [
  { patientId: 1001, days: FIRST_PATTERN, startTime: "08:00", weight: 74.5, startedDaysAgo: 120 },
  { patientId: 1003, days: FIRST_PATTERN, startTime: "08:00", weight: 81.2, startedDaysAgo: 104 },
  { patientId: 1010, days: FIRST_PATTERN, startTime: "12:30", weight: 62.8, startedDaysAgo: 96 },
  { patientId: 1015, days: FIRST_PATTERN, startTime: "17:00", weight: 88.4, startedDaysAgo: 60 },
  { patientId: 1019, days: SECOND_PATTERN, startTime: "08:00", weight: 79.6, startedDaysAgo: 82 },
  { patientId: 1006, days: SECOND_PATTERN, startTime: "08:00", weight: 58.3, startedDaysAgo: 80 },
  { patientId: 1007, days: SECOND_PATTERN, startTime: "12:30", weight: 91.7, startedDaysAgo: 45 },
  { patientId: 1020, days: SECOND_PATTERN, startTime: "17:00", weight: 66.1, startedDaysAgo: 30 },
  { patientId: 1016, days: FIRST_PATTERN, startTime: "12:30", weight: 70.9, startedDaysAgo: 75, endedDaysAgo: 24 },
];

const HISTORY_DAYS = 42; // sessions older than six weeks are left out, to keep patient histories short
const SESSION_NOTES = ["Cramps in the last half hour, eased with less fluid removed.", "Felt well throughout.", "Fistula worked well."];

type DialysisTables = Pick<
  MockDatabase,
  "dialysis_machines" | "dialysis_schedules" | "dialysis_schedule_days" | "dialysis_sessions"
>;

export function seedDialysis(today: string, now: Date): DialysisTables {
  const random = createRandom(77);
  const dialysis_schedules: DialysisScheduleRow[] = SCHEDULES.map((seed, index) => ({
    id: index + 1,
    patient_id: seed.patientId,
    doctor_id: index % 3 === 2 ? 2 : 3,
    start_time: seed.startTime,
    duration_minutes: 240,
    start_date: addDays(today, -seed.startedDaysAgo),
    end_date: seed.endedDaysAgo ? addDays(today, -seed.endedDaysAgo) : null,
    is_active: !seed.endedDaysAgo,
    created_at: toTimestamp(addDays(today, -seed.startedDaysAgo - 2), "11:00"),
  }));

  function recordCompleted(session: DialysisSessionRow, schedule: DialysisScheduleRow, dryWeight: number) {
    const gain = 1.5 + Math.round(random() * 17) / 10;
    const startedAt = toTimestamp(session.session_date, schedule.start_time);
    session.status = "completed";
    session.machine_id = 1 + ((schedule.id - 1) % 5);
    session.started_at = startedAt;
    session.ended_at = addMinutes(startedAt, schedule.duration_minutes);
    session.pre_weight_kg = (dryWeight + gain).toFixed(2);
    session.post_weight_kg = dryWeight.toFixed(2);
    session.pre_bp_systolic = 142 + Math.floor(random() * 22);
    session.pre_bp_diastolic = 82 + Math.floor(random() * 10);
    session.post_bp_systolic = 124 + Math.floor(random() * 14);
    session.post_bp_diastolic = 72 + Math.floor(random() * 10);
    session.fluid_removed_ml = Math.round(gain * 10) * 100;
    session.notes = random() < 0.25 ? SESSION_NOTES[Math.floor(random() * SESSION_NOTES.length)] : null;
  }

  const dialysis_sessions: DialysisSessionRow[] = [];
  dialysis_schedules.forEach((schedule, index) => {
    const sessions = planSessions({
      schedule,
      days: SCHEDULES[index].days,
      from: addDays(today, -HISTORY_DAYS),
      to: addDays(today, 28),
      firstId: dialysis_sessions.length + 1,
    });
    for (const session of sessions) {
      const endsAt = addMinutes(toTimestamp(session.session_date, schedule.start_time), schedule.duration_minutes);
      const chance = random();
      if (session.session_date < today) {
        if (chance < 0.05) session.status = "missed";
        else if (chance < 0.08) session.status = "cancelled";
        else recordCompleted(session, schedule, SCHEDULES[index].weight);
      } else if (session.session_date === today && schedule.start_time === "08:00" && new Date(endsAt) < now) {
        // This morning's sessions are recorded once they would really be over; later ones wait for the demo.
        recordCompleted(session, schedule, SCHEDULES[index].weight);
      }
    }
    dialysis_sessions.push(...sessions);
  });

  return {
    dialysis_machines: Array.from({ length: 6 }, (_, index) => ({
      id: index + 1,
      serial_number: `DEMO-${String(index + 1).padStart(4, "0")}`,
      model: index < 3 ? "Model A" : "Model B",
      station_number: index + 1,
      status: index === 5 ? "maintenance" : "available",
    })),
    dialysis_schedules,
    dialysis_schedule_days: SCHEDULES.flatMap((seed, index) =>
      seed.days.map((day) => ({ schedule_id: index + 1, day_of_week: day })),
    ),
    dialysis_sessions,
  };
}
