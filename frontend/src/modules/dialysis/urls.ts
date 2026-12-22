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

export function getSessionUrl(sessionId: number): string {
  return `/dialysis/sessions/${sessionId}`;
}
