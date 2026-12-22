import Link from "next/link";
import { PageColumns } from "@/components/ui/PageColumns";
import { formatDateTime } from "@/lib/dates";
import { CalendarSyncNote } from "@/modules/appointments/components/CalendarSyncNote";
import { CalendarSyncTag } from "@/modules/appointments/components/CalendarSyncTag";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import type { Appointment } from "@/modules/appointments/types";

type CalendarSyncPanelProps = {
  calendarId: string | null;
  appointments: Appointment[]; // this week's, cancelled ones included
};

// How this week stands in the doctor's Google calendar: which calendar, how many events, and the
// visits whose event was removed or is still waiting.
export function CalendarSyncPanel({ calendarId, appointments }: CalendarSyncPanelProps) {
  const createdCount = appointments.filter((visit) => visit.calendarSync === "created").length;
  const others = appointments.filter((visit) => visit.calendarSync === "waiting" || visit.status === "cancelled");

  return (
    <section aria-labelledby="sync-title" className="mt-10">
      <PageColumns aside={<CalendarSyncNote />}>
        <div className="flex flex-col gap-4">
          <h2 id="sync-title" className="font-display text-3xl font-bold">
            Google Calendar
          </h2>
          {calendarId ? (
            <p>
              <span className="font-semibold wrap-anywhere">{calendarId}</span> would hold {createdCount}{" "}
              {createdCount === 1 ? "event" : "events"} for this week.
            </p>
          ) : (
            <p>This doctor has no calendar linked. An admin can add the calendar ID on the doctor&apos;s form. Bookings work without it.</p>
          )}
          {others.length > 0 && (
            <ul className="flex flex-col gap-1">
              {others.map((visit) => (
                <li key={visit.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-[4px] px-3 py-2 odd:bg-zebra">
                  <Link href={getAppointmentUrl(visit.id)} className="text-ink underline decoration-field-line hover:decoration-ink">
                    {formatDateTime(visit.scheduledAt)}, {visit.patient.fullName}
                  </Link>
                  <span className="flex flex-wrap gap-x-4">
                    {visit.status === "cancelled" && <span className="text-muted">Visit cancelled</span>}
                    <CalendarSyncTag sync={visit.calendarSync} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PageColumns>
    </section>
  );
}
