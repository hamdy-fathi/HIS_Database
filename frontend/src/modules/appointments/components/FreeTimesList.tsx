import { formatWeekdayDate, getHospitalTime } from "@/lib/dates";
import type { FreeDay } from "@/modules/appointments/types";

type FreeTimesListProps = {
  days: FreeDay[]; // from getFreeDays()
};

// A doctor's free times to read (not to pick), one row per day.
export function FreeTimesList({ days }: FreeTimesListProps) {
  return (
    <dl className="@container">
      {days.map(({ date, slots }) => (
        <div key={date} className="grid gap-x-5 border-t-2 border-field-line py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
          <dt className="font-semibold">{formatWeekdayDate(date)}</dt>
          <dd className={slots.length > 0 ? "grid grid-cols-4 gap-y-0.5 tabular-nums @md:grid-cols-6 @2xl:grid-cols-12" : "text-muted"}>
            {slots.length > 0 ? slots.map((slot) => <span key={slot.startsAt}>{getHospitalTime(slot.startsAt)}</span>) : "Nothing free"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
