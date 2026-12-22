import type { StatusTone } from "@/components/ui/StatusTag";
import type { DayOfWeek, SessionStatus } from "@/modules/dialysis/types";

export const SESSION_STATUS_LABELS: Record<SessionStatus, string> = {
  scheduled: "Scheduled",
  completed: "Completed",
  missed: "Missed",
  cancelled: "Cancelled",
};

export const SESSION_STATUS_TONES: Record<SessionStatus, StatusTone> = {
  scheduled: "waiting",
  completed: "done",
  missed: "problem",
  cancelled: "stopped",
};

export function getDayLabel(day: DayOfWeek): string {
  return day[0].toUpperCase() + day.slice(1);
}

// ["saturday", "monday"] → "Sat, Mon"
export function formatDays(days: DayOfWeek[]): string {
  return days.map((day) => getDayLabel(day).slice(0, 3)).join(", ");
}
