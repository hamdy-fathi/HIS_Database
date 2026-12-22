import { parseId } from "@/lib/form-data";
import {
  APPOINTMENT_STATUSES,
  type AppointmentFilters,
  type AppointmentPeriod,
  type AppointmentStatus,
} from "@/modules/appointments/types";
import { parseQuery } from "@/modules/patients/list-url";

// The appointments list keeps its filters in the URL: /appointments?period=past&status=completed&doctor=2&q=mona
// so a filtered list can be linked, and a booking link can start filled in.

export const PERIOD_LABELS: Record<AppointmentPeriod, string> = {
  today: "Today",
  upcoming: "From today",
  past: "Past",
  all: "All dates",
};

type UrlParams = Record<string, string | string[] | undefined>;

// `defaultDoctorId`: a doctor's list starts on their own visits; ?doctor=all shows everyone's.
export function parseAppointmentFilters(params: UrlParams, defaultDoctorId: number | null): AppointmentFilters {
  const period = String(params.period ?? "") as AppointmentPeriod;
  const status = String(params.status ?? "") as AppointmentStatus;
  return {
    period: period in PERIOD_LABELS ? period : "upcoming",
    status: APPOINTMENT_STATUSES.includes(status) ? status : null,
    doctorId: params.doctor === undefined ? defaultDoctorId : parseId(params.doctor),
    query: parseQuery(params.q),
  };
}

export function getAppointmentsUrl(filters: AppointmentFilters, page = 1): string {
  const params = new URLSearchParams({
    period: filters.period,
    status: filters.status ?? "all",
    doctor: filters.doctorId ? String(filters.doctorId) : "all",
  });
  if (filters.query) params.set("q", filters.query);
  if (page > 1) params.set("page", String(page));
  return `/appointments?${params}`;
}

export function getAppointmentUrl(appointmentId: number): string {
  return `/appointments/${appointmentId}`;
}

type BookingUrlOptions = { patientId?: number; doctorId?: number; followUpOfId?: number };

export function getBookingUrl({ patientId, doctorId, followUpOfId }: BookingUrlOptions = {}): string {
  const params = new URLSearchParams();
  if (patientId) params.set("patient", String(patientId));
  if (doctorId) params.set("doctor", String(doctorId));
  if (followUpOfId) params.set("followUpOf", String(followUpOfId));
  const queryString = params.toString();
  return queryString ? `/appointments/new?${queryString}` : "/appointments/new";
}
