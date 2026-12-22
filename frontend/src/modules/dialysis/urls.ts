import type { SessionPeriod } from "@/modules/dialysis/types";

export type DialysisView = SessionPeriod | "schedules";

export function getDialysisUrl(view: DialysisView = "today", { query = "", page = 1 } = {}): string {
  const params = new URLSearchParams();
  if (view !== "today") params.set("view", view);
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const queryString = params.toString();
  return queryString ? `/dialysis?${queryString}` : "/dialysis";
}

export function getScheduleUrl(scheduleId: number): string {
  return `/dialysis/schedules/${scheduleId}`;
}

// The API's day list: one hospital date. done: the message to show after an action.
export function getDialysisDayUrl(date: string, done?: string): string {
  return `/dialysis?date=${date}${done ? `&done=${done}` : ""}`;
}

// The API has no GET for one session, so its page finds it in its day's list: the URL carries the date.
export function getSessionUrl(sessionId: number, sessionDate: string): string {
  return `/dialysis/sessions/${sessionId}?date=${sessionDate}`;
}

export function getNewScheduleUrl(patientId: number): string {
  return `/dialysis/schedules/new?patient=${patientId}`;
}
