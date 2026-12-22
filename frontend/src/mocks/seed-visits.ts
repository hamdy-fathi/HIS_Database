import { addDays, addMinutes, addMinutesToTime, getWeekdayName, toTimestamp } from "@/lib/dates";
import { createRandom } from "@/mocks/random";
import type { AppointmentRow, DoctorRow, OperationDoctorRow, OperationRow } from "@/mocks/tables";

const DAYS_BACK = 190; // a little over six months, enough for the dashboard's months
const DAYS_AHEAD = 16;
const PAEDIATRICIAN_ID = 6;
const CHILDREN = [1011, 1014];
const LAST_PATIENT_WITH_HISTORY = 1023; // 1024 to 1026 are new: no history, so they can be deleted

const NOTES = [
  "Referred by a family doctor for a raised creatinine.",
  "Asks about swelling in both ankles in the evening.",
  "Bring the last blood test and the list of medicines.",
  "Wants to discuss dialysis options with her daughter present.",
  null,
  null,
];
const CONSULTATION_OUTCOMES = [
  "Kidney function reduced but stable. Repeat creatinine and potassium in four weeks.",
  "Blood pressure high at 158/94. Medicine adjusted, home readings twice a day.",
  "Protein in the urine confirmed. Ultrasound requested, low-salt diet explained.",
  "Kidney stones seen on the scan. Drink more water, review after two weeks.",
  "Suitable for dialysis. Fistula assessment arranged with vascular access surgery.",
  "Anaemia linked to kidney disease. Iron started, blood count in one month.",
];
const FOLLOW_UP_OUTCOMES = [
  "Creatinine unchanged. Continue the same medicines, next review in two months.",
  "Blood pressure now 132/80. Keep the current dose.",
  "Swelling gone. Water tablet reduced to every other day.",
  "Potassium back to normal. Diet sheet reviewed, no change to medicines.",
  "Fistula healed well and ready to use.",
];

function pick<Item>(items: Item[], random: () => number): Item {
  return items[Math.floor(random() * items.length)];
}

// About one visit per working day for six months, plus a full day today. No doctor is ever booked twice.
export function seedAppointments(today: string, doctors: DoctorRow[]): AppointmentRow[] {
  const random = createRandom(2026);
  const appointments: AppointmentRow[] = [];
  const lastCompletedVisit = new Map<number, number>(); // patient → their latest completed visit
  const taken = new Set<string>();

  function add(visit: { date: string; time: string; doctorId: number; patientId: number; status: AppointmentRow["status"]; minutes?: number }) {
    taken.add(`${visit.doctorId} ${visit.date} ${visit.time}`);
    const scheduledAt = toTimestamp(visit.date, visit.time);
    const originalId = lastCompletedVisit.get(visit.patientId) ?? null;
    const isFollowUp = originalId !== null && random() < 0.7;
    const hasCalendar = doctors.some((doctor) => doctor.user_id === visit.doctorId && doctor.google_calendar_id);
    const id = appointments.length + 1;
    appointments.push({
      id,
      patient_id: visit.patientId,
      doctor_id: visit.doctorId,
      booked_by_id: 7 + (id % 3),
      follow_up_of_id: isFollowUp ? originalId : null,
      scheduled_at: scheduledAt,
      ends_at: addMinutes(scheduledAt, visit.minutes ?? 30),
      type: isFollowUp ? "follow_up" : "consultation",
      status: visit.status,
      price_paid: visit.status === "completed" ? "300.00" : null,
      notes: pick(NOTES, random),
      outcome: visit.status === "completed" ? pick(isFollowUp ? FOLLOW_UP_OUTCOMES : CONSULTATION_OUTCOMES, random) : null,
      google_event_id: hasCalendar && visit.status !== "cancelled" ? `mock-event-${id}` : null,
      booked_at: addMinutes(scheduledAt, -60 * 24 * (3 + Math.floor(random() * 9))),
    });
    if (visit.status === "completed") lastCompletedVisit.set(visit.patientId, id);
  }

  function pickVisit(date: string, status: AppointmentRow["status"]) {
    const isChild = random() < 0.12;
    const doctorId = isChild ? PAEDIATRICIAN_ID : 2 + Math.floor(random() * 4);
    let patientId = isChild ? pick(CHILDREN, random) : 1001 + Math.floor(random() * (LAST_PATIENT_WITH_HISTORY - 1000));
    if (!isChild && CHILDREN.includes(patientId)) patientId += 1;
    const time = addMinutesToTime("09:00", 30 * Math.floor(random() * 11));
    if (!taken.has(`${doctorId} ${date} ${time}`)) add({ date, time, doctorId, patientId, status });
  }

  for (let offset = -DAYS_BACK; offset <= DAYS_AHEAD; offset++) {
    const date = addDays(today, offset);
    if (offset === 0) {
      add({ date, time: "09:30", doctorId: 2, patientId: 1004, status: "booked" });
      add({ date, time: "10:30", doctorId: 2, patientId: 1009, status: "booked", minutes: 45 });
      add({ date, time: "11:00", doctorId: 3, patientId: 1017, status: "booked" });
      add({ date, time: "12:00", doctorId: 6, patientId: 1011, status: "booked" });
      add({ date, time: "13:00", doctorId: 2, patientId: 1021, status: "booked" });
      add({ date, time: "14:00", doctorId: 4, patientId: 1012, status: "booked" });
      continue;
    }
    if (getWeekdayName(date) === "Friday") continue;

    const visitsThatDay = random() < 0.55 ? 1 : 2;
    for (let visit = 0; visit < visitsThatDay; visit++) {
      if (offset > 0) pickVisit(date, random() < 0.08 ? "cancelled" : "booked");
      else pickVisit(date, random() < 0.14 ? "cancelled" : "completed");
    }
  }

  // Yesterday's visit that still needs its outcome, next visits for two people in the demo,
  // and one booking that was saved while the calendar could not be reached.
  add({ date: addDays(today, -1), time: "15:00", doctorId: 2, patientId: 1002, status: "booked" });
  add({ date: addDays(today, 5), time: "15:00", doctorId: 2, patientId: 1019, status: "booked" });
  add({ date: addDays(today, 2), time: "15:30", doctorId: 2, patientId: 1008, status: "booked" });
  appointments[appointments.length - 1].google_event_id = null;

  return appointments;
}

type OperationSeed = {
  offset: number; // days from today
  time: string;
  patientId: number;
  name: string;
  status: OperationRow["status"];
  outcome?: string;
  notes?: string;
  team: [doctorId: number, teamRole: string][];
};

const OPERATIONS: OperationSeed[] = [
  {
    offset: -164, time: "09:00", patientId: 1003, name: "Arteriovenous fistula creation", status: "completed",
    outcome: "Fistula created in the left forearm. Good flow at the end. Ready for use in six to eight weeks.",
    team: [[5, "Lead surgeon"], [2, "Nephrologist"]],
  },
  {
    offset: -131, time: "10:30", patientId: 1019, name: "Arteriovenous fistula creation", status: "completed",
    outcome: "Fistula created in the right forearm. No bleeding. Arm exercises explained.",
    team: [[5, "Lead surgeon"], [3, "Nephrologist"]],
  },
  {
    offset: -88, time: "11:00", patientId: 1006, name: "Tunnelled dialysis catheter insertion", status: "completed",
    outcome: "Catheter placed and working. Position confirmed on X-ray.", team: [[5, "Lead surgeon"]],
  },
  {
    offset: -47, time: "09:30", patientId: 1018, name: "Kidney biopsy", status: "completed",
    outcome: "Two samples taken. No complications after six hours of rest.", team: [[2, "Lead"], [4, "Assistant"]],
  },
  {
    offset: -20, time: "12:00", patientId: 1015, name: "Fistula repair", status: "cancelled",
    notes: "Fever on the morning of the operation. To be booked again.", team: [[5, "Lead surgeon"]],
  },
  {
    offset: 3, time: "09:00", patientId: 1005, name: "Arteriovenous fistula creation", status: "scheduled",
    notes: "Stop blood thinner two days before.", team: [[5, "Lead surgeon"], [2, "Nephrologist"]],
  },
  {
    offset: 8, time: "11:30", patientId: 1013, name: "Peritoneal dialysis catheter insertion", status: "scheduled",
    team: [[5, "Lead surgeon"], [3, "Nephrologist"]],
  },
];

export function seedOperations(today: string): { operations: OperationRow[]; operation_doctors: OperationDoctorRow[] } {
  return {
    operations: OPERATIONS.map((seed, index) => ({
      id: index + 1,
      patient_id: seed.patientId,
      operation_name: seed.name,
      scheduled_at: toTimestamp(addDays(today, seed.offset), seed.time),
      status: seed.status,
      outcome: seed.outcome ?? null,
      notes: seed.notes ?? null,
    })),
    operation_doctors: OPERATIONS.flatMap((seed, index) =>
      seed.team.map(([doctorId, teamRole]) => ({ operation_id: index + 1, doctor_id: doctorId, team_role: teamRole })),
    ),
  };
}
