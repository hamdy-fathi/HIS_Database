import { getWeekStart, isRealIsoDate } from "@/lib/dates";

// The calendar's URL: /calendar?doctor=2&week=2026-12-19. Any date of the week works.
export function getCalendarUrl(doctorId: number, week?: string): string {
  return `/calendar?doctor=${doctorId}${week ? `&week=${week}` : ""}`;
}

export function parseWeek(value: unknown, today: string): string {
  return getWeekStart(typeof value === "string" && isRealIsoDate(value) ? value : today);
}
