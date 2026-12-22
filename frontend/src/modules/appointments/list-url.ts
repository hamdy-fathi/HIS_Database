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
  all: "All dates",
  today: "Today",
  upcoming: "From today",
  past: "Past",
};

type UrlParams = Record<string, string | string[] | undefined>;

// `ownDoctorId`: a signed-in doctor only ever gets their own visits, whatever the address says.
export function parseAppointmentFilters(params: UrlParams, ownDoctorId: number | null): AppointmentFilters {
  const period = String(params.period ?? "") as AppointmentPeriod;
  const status = String(params.status ?? "") as AppointmentStatus;
  return {
    period: period in PERIOD_LABELS ? period : "all", // every visit until someone narrows it
    status: APPOINTMENT_STATUSES.includes(status) ? status : null,
    doctorId: ownDoctorId ?? parseId(params.doctor),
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

export function getRescheduleUrl(appointmentId: number): string {
  return `/appointments/${appointmentId}/reschedule`;
}

// Only the visit's doctor books a follow-up, after the visit is completed.
export function getFollowUpUrl(appointmentId: number): string {
  return `/appointments/${appointmentId}/follow-up`;
}

type BookingUrlOptions = { patientId?: number; doctorId?: number };

// Reception's booking form, filled in as far as the link knows.
export function getBookingUrl({ patientId, doctorId }: BookingUrlOptions = {}): string {
  const params = new URLSearchParams();
  if (patientId) params.set("patient", String(patientId));
  if (doctorId) params.set("doctor", String(doctorId));
  const queryString = params.toString();
  return queryString ? `/appointments/new?${queryString}` : "/appointments/new";
}

// A patient moves one of their own visits on the booking screen.
export function getOwnVisitMoveUrl(appointmentId: number): string {
  return `/book-visit?move=${appointmentId}`;
}
