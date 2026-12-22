import { formatWeekdayDate, getHospitalTime } from "@/lib/dates";
import type { FreeDay } from "@/modules/appointments/types";

type FreeTimesListProps = {
  days: FreeDay[]; // from getFreeDays(), in date order
};

const listFormat = new Intl.ListFormat("en-GB", { type: "conjunction" });

// A doctor's free times to read (not to pick). Each day with free half hours gets a row of times;
// the days with none share one line under them, so a busy week isn't a column of "Nothing free".
export function FreeTimesList({ days }: FreeTimesListProps) {
  const freeDays = days.filter(({ slots }) => slots.length > 0);
  const daysWithNothingFree = days.filter(({ slots }) => slots.length === 0).map(({ date }) => formatWeekdayDate(date));

  return (
    <div className="border-b-2 border-field-line">
      {freeDays.length > 0 && (
        <dl>
          {freeDays.map(({ date, slots }) => (
            <div key={date} className="grid gap-x-5 gap-y-2 border-t-2 border-field-line py-3 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
              <dt className="flex items-baseline gap-x-2 sm:flex-col">
                <span className="font-semibold">{formatWeekdayDate(date)}</span>
                <span className="text-base text-muted">{slots.length} free</span>
              </dt>
              <dd>
                <ul className="flex flex-wrap gap-2">
                  {slots.map((slot) => (
                    <li key={slot.startsAt} className="rounded-[4px] bg-zebra px-2.5 py-1 font-semibold tabular-nums">
                      {getHospitalTime(slot.startsAt)}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      )}
      {daysWithNothingFree.length > 0 && (
        <p className="border-t-2 border-field-line py-3 text-muted">
          {freeDays.length === 0 && daysWithNothingFree.length > 1
            ? `Nothing free from ${daysWithNothingFree[0]} to ${daysWithNothingFree.at(-1)}.`
            : `Nothing free on ${listFormat.format(daysWithNothingFree)}.`}
        </p>
      )}
    </div>
  );
}
