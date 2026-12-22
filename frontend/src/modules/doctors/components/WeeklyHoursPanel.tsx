import Link from "next/link";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { deleteHoursAction } from "@/modules/doctors/actions";
import { WeeklyHoursForm } from "@/modules/doctors/components/WeeklyHoursForm";
import { DAY_LABELS } from "@/modules/doctors/labels";
import { DAYS_OF_WEEK, type DoctorOwner, type WeeklyHours } from "@/modules/doctors/types";

type WeeklyHoursPanelProps = {
  owner: DoctorOwner;
  hours: WeeklyHours[]; // Monday first, then by start time (the API's order)
  editingId: number | null; // ?hours= : the window being changed, in place of the add form
  pageHref: string; // this page without ?hours=
};

// The clinic hours patients can book, week by week. One form at a time: adding, or changing the
// window picked from the list, so every field keeps a unique id.
export function WeeklyHoursPanel({ owner, hours, editingId, pageHref }: WeeklyHoursPanelProps) {
  const isOwn = owner === "me";
  const editing = hours.find((window) => window.id === editingId) ?? null;
  const days = DAYS_OF_WEEK.filter((day) => hours.some((window) => window.dayOfWeek === day));

  return (
    <section id="hours" aria-labelledby="hours-title" className="flex scroll-mt-6 flex-col gap-5">
      <div>
        <h2 id="hours-title" className="font-display text-3xl font-bold">
          Weekly clinic hours
        </h2>
        <p className="mt-1 text-base text-muted">
          Hospital time. Patients book half-hour visits inside {isOwn ? "your" : "these"} hours.
        </p>
      </div>
      {days.length === 0 ? (
        <p className="text-muted">{isOwn ? "You have" : "This doctor has"} no clinic hours yet, so nobody can book a visit.</p>
      ) : (
        <dl className="flex flex-col divide-y-2 divide-field-line border-y-2 border-field-line">
          {days.map((day) => (
            <div key={day} className="grid gap-x-5 gap-y-1 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
              <dt className="font-semibold">{DAY_LABELS[day]}</dt>
              {hours
                .filter((window) => window.dayOfWeek === day)
                .map((window) => (
                  <dd key={window.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:col-start-2">
                    <span className="min-w-28 font-display text-lg font-bold">
                      {window.startTime}–{window.endTime}
                    </span>
                    <Link
                      href={`${pageHref}?hours=${window.id}#hours`}
                      scroll={false}
                      aria-label={`Change ${DAY_LABELS[day]} ${window.startTime} to ${window.endTime}`}
                      className="py-2 font-semibold text-ink underline"
                    >
                      Change
                    </Link>
                    <ConfirmButton
                      label="Remove"
                      ariaLabel={`Remove ${DAY_LABELS[day]} ${window.startTime} to ${window.endTime}`}
                      keepLabel="Keep hours"
                      pendingLabel="Removing…"
                      title="Remove these hours?"
                      size="small"
                      action={deleteHoursAction.bind(null, owner, window.id)}
                    >
                      <p>
                        {DAY_LABELS[day]}, {window.startTime} to {window.endTime}. Nobody can book these times any more. Visits
                        already booked inside them must be moved or cancelled first.
                      </p>
                    </ConfirmButton>
                  </dd>
                ))}
            </div>
          ))}
        </dl>
      )}
      {/* key: a new form after each save, so it starts from the defaults again. */}
      <WeeklyHoursForm key={editing ? `change-${editing.id}` : `add-${hours.length}`} owner={owner} hours={editing} cancelHref={`${pageHref}#hours`} />
    </section>
  );
}
