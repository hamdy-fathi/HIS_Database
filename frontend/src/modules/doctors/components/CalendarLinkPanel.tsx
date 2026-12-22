import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Notice } from "@/components/ui/Notice";
import { removeCalendarAction } from "@/modules/doctors/actions";
import { CalendarForm } from "@/modules/doctors/components/CalendarForm";
import type { DoctorCalendar, DoctorOwner } from "@/modules/doctors/types";

type CalendarLinkPanelProps = {
  owner: DoctorOwner;
  calendar: DoctorCalendar;
};

// The Google calendar a doctor's visits are copied into: what to share it with, and its ID.
export function CalendarLinkPanel({ owner, calendar }: CalendarLinkPanelProps) {
  const whose = owner === "me" ? "your" : "the doctor's";

  return (
    <section aria-labelledby="calendar-title" className="flex flex-col gap-5">
      <div>
        <h2 id="calendar-title" className="font-display text-3xl font-bold">
          Google Calendar
        </h2>
        <p className="mt-1 text-base text-muted">Booked visits are copied into {whose} own calendar, and moved or removed with them.</p>
      </div>

      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-muted">Linked now:</span>
        {calendar.calendarId ? (
          <span className="font-semibold wrap-anywhere">{calendar.calendarId}</span>
        ) : (
          <span className="font-semibold">No calendar</span>
        )}
      </p>

      {calendar.syncEnabled && calendar.shareWith ? (
        <Notice icon="cloudCheck">
          First, in Google Calendar, share {whose} calendar with{" "}
          <span className="font-semibold wrap-anywhere">{calendar.shareWith}</span> and choose “Make changes to events”. Then
          paste its ID here.
        </Notice>
      ) : (
        <Notice icon="cloudOff">
          The sync is switched off on this server, so nothing is sent to Google yet. A calendar saved now is used once it is switched on.
        </Notice>
      )}

      <CalendarForm owner={owner} calendarId={calendar.calendarId} />

      {calendar.calendarId && (
        <div>
          <ConfirmButton
            label="Unlink calendar"
            keepLabel="Keep it linked"
            pendingLabel="Unlinking…"
            title="Unlink this calendar?"
            size="small"
            action={removeCalendarAction.bind(null, owner)}
          >
            <p>Upcoming visits are taken out of {calendar.calendarId}, and new ones are no longer copied there.</p>
          </ConfirmButton>
        </div>
      )}
    </section>
  );
}
