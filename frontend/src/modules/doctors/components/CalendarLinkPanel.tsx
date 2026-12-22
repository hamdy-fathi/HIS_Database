import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { removeCalendarAction } from "@/modules/doctors/actions";
import { CalendarForm } from "@/modules/doctors/components/CalendarForm";
import type { DoctorCalendar, DoctorOwner } from "@/modules/doctors/types";

type CalendarLinkPanelProps = {
  owner: DoctorOwner;
  calendar: DoctorCalendar;
};

// The Google calendar a doctor's visits are copied into: the one linked now, then a card to change it,
// laid out like the clinic hours beside it (a list row, then a card whose buttons end on the same line).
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

      {calendar.calendarId ? (
        <dl className="grid gap-x-5 gap-y-1 border-y-2 border-field-line py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
          <dt className="font-semibold">Linked now</dt>
          <dd className="font-semibold wrap-anywhere">{calendar.calendarId}</dd>
        </dl>
      ) : (
        <p className="text-muted">No calendar is linked yet, so visits are not copied anywhere.</p>
      )}

      <CalendarForm
        owner={owner}
        calendarId={calendar.calendarId}
        unlinkButton={
          calendar.calendarId ? (
            <ConfirmButton
              label="Unlink calendar"
              keepLabel="Keep it linked"
              pendingLabel="Unlinking…"
              title="Unlink this calendar?"
              action={removeCalendarAction.bind(null, owner)}
            >
              <p>
                Upcoming visits are taken out of <span className="wrap-anywhere">{calendar.calendarId}</span>, and new ones are no
                longer copied there.
              </p>
            </ConfirmButton>
          ) : null
        }
      >
        {calendar.syncEnabled && calendar.shareWith ? (
          <>
            First, in Google Calendar, share {whose} calendar with{" "}
            <span className="font-semibold wrap-anywhere">{calendar.shareWith}</span> and choose “Make changes to events”.
            Then paste its ID below.
          </>
        ) : (
          <>The sync is switched off on this server, so nothing is sent to Google yet. A calendar saved now is used once it is switched on.</>
        )}
      </CalendarForm>
    </section>
  );
}
