import { formatWeekdayDate } from "@/lib/dates";
import type { FreeDay } from "@/modules/appointments/types";

type FreeTimesListProps = {
  days: FreeDay[];
};

// A doctor's free half hours, one row per day. A clinic day has 12, so the columns divide 12.
export function FreeTimesList({ days }: FreeTimesListProps) {
  return (
    <dl className="@container">
      {days.map(({ date, times }) => (
        <div key={date} className="grid gap-x-5 border-t-2 border-field-line py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
          <dt className="font-semibold">{formatWeekdayDate(date)}</dt>
          <dd className={times.length > 0 ? "grid grid-cols-4 gap-y-0.5 tabular-nums @md:grid-cols-6 @2xl:grid-cols-12" : "text-muted"}>
            {times.length > 0 ? times.map((time) => <span key={time}>{time}</span>) : "Nothing free"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
