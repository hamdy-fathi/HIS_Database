import { isRealIsoDate } from "@/lib/dates";
import { SESSION_STATUSES, type SessionListFilters } from "@/modules/dialysis/types";
import { parseQuery } from "@/modules/patients/list-url";

export type DialysisView = "sessions" | "schedules";

type UrlParams = Record<string, string | string[] | undefined>;

// The sessions list: every session, unless filters narrow it. /dialysis?from=&to=&status=&q=&page=
export function getSessionsUrl(filters: Partial<SessionListFilters> = {}, page = 1): string {
  const params = new URLSearchParams();
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.status) params.set("status", filters.status);
  if (filters.query) params.set("q", filters.query);
  if (page > 1) params.set("page", String(page));
  const queryString = params.toString();
  return queryString ? `/dialysis?${queryString}` : "/dialysis";
}

// Reads the filters from the address. Anything missing or wrong means "no filter". Days given the
// wrong way round are swapped: that is the range the person meant.
export function parseSessionFilters(params: UrlParams): SessionListFilters {
  const readDay = (value: UrlParams[string]) => (typeof value === "string" && isRealIsoDate(value) ? value : null);
  const [first, last] = [readDay(params.from), readDay(params.to)];
  const isBackwards = first !== null && last !== null && last < first;
  return {
    from: isBackwards ? last : first,
    to: isBackwards ? first : last,
    status: SESSION_STATUSES.find((status) => status === params.status) ?? null,
    query: parseQuery(params.q),
  };
}

export function isFiltered({ from, to, status, query }: SessionListFilters): boolean {
  return Boolean(from || to || status || query);
}

// Every schedule, the active ones first. query: the patient's name or ID.
export function getSchedulesUrl(query = ""): string {
  const params = new URLSearchParams({ view: "schedules" });
  if (query) params.set("q", query);
  return `/dialysis?${params}`;
}

export function getScheduleUrl(scheduleId: number): string {
  return `/dialysis/schedules/${scheduleId}`;
}

// The API has no GET for one session, so its page finds it in its day's list: the URL carries the date.
export function getSessionUrl(sessionId: number, sessionDate: string): string {
  return `/dialysis/sessions/${sessionId}?date=${sessionDate}`;
}

// The signed-in patient chooses the days of one of their dialysis decisions.
export function getOwnScheduleUrl(decisionId: number): string {
  return `/my-record/dialysis?decision=${decisionId}`;
}

// decisionId: the doctor's decision to plan, already chosen in the form.
export function getNewScheduleUrl(patientId: number, decisionId?: number): string {
  return `/dialysis/schedules/new?patient=${patientId}${decisionId ? `&decision=${decisionId}` : ""}`;
}
