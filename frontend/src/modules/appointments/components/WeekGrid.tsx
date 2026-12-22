import Link from "next/link";
import { addMinutesToTime, formatDate, getHospitalDate, getHospitalTime, getMinutesBetween, getWeekdayName } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { CalendarSyncTag } from "@/modules/appointments/components/CalendarSyncTag";
import { STATUS_LABELS } from "@/modules/appointments/labels";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import type { Appointment } from "@/modules/appointments/types";

type WeekGridProps = {
  days: string[]; // seven dates, Saturday first
  appointments: Appointment[];
  today: string;
};

const STEP = 15; // minutes per grid row
const toMinutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

// The week on wide screens: a column per day, a row per quarter of an hour, each visit as tall as
// it is long. The hours stretch when a visit falls outside 9 to 15. Cancelled visits are not on the
// grid, because their time is free again: the sync panel below lists them.
export function WeekGrid({ days, appointments, today }: WeekGridProps) {
  const visits = appointments.filter((visit) => visit.status !== "cancelled");
  const starts = visits.map((visit) => toMinutes(getHospitalTime(visit.scheduledAt)));
  const firstHour = Math.floor(Math.min(9 * 60, ...starts) / 60);
  const lastMinute = Math.max(15 * 60, ...visits.map((visit, index) => starts[index] + getMinutesBetween(visit.scheduledAt, visit.endsAt)));
  const hours = Array.from({ length: Math.ceil(lastMinute / 60) - firstHour }, (_, index) => firstHour + index);
  const toRow = (minutes: number) => (minutes - firstHour * 60) / STEP + 2; // row 1 is the day names

  return (
    <div
      className="relative hidden grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] lg:grid"
      style={{ gridTemplateRows: `auto repeat(${hours.length * (60 / STEP)}, 1.5rem)` }}
    >
      {days.map((day, index) => (
        <div
          key={day}
          style={{ gridColumn: index + 2, gridRow: 1 }}
          className={cn("mx-0.5 mb-1 rounded-[4px] px-3 py-2 leading-tight", day === today ? "bg-sign-current text-navy" : "bg-sign text-on-sign")}
        >
          <p className="font-display text-lg font-semibold">{getWeekdayName(day)}</p>
          <p className="text-base">
            {formatDate(day).slice(0, -5)}
            {day === today && ", today"}
          </p>
        </div>
      ))}
      {days.map((day, index) => (
        <div
          key={day}
          aria-hidden="true"
          style={{ gridColumn: index + 2, gridRow: "2 / -1" }}
          className={cn("mx-0.5", index % 2 === 0 ? "bg-zebra" : "bg-zebra/50")}
        />
      ))}
      {hours.map((hour) => (
        <div
          key={hour}
          style={{ gridColumn: "1 / -1", gridRow: toRow(hour * 60) }}
          className="pointer-events-none z-0 border-t border-field-line/50 text-base text-muted"
        >
          <span className="relative -top-3 bg-page pr-2">{addMinutesToTime("00:00", hour * 60)}</span>
        </div>
      ))}
      {visits.map((visit, index) => {
        const minutes = getMinutesBetween(visit.scheduledAt, visit.endsAt);
        return (
          <Link
            key={visit.id}
            href={getAppointmentUrl(visit.id)}
            style={{
              gridColumn: days.indexOf(getHospitalDate(visit.scheduledAt)) + 2,
              gridRow: `${toRow(starts[index])} / span ${Math.max(1, minutes / STEP)}`,
            }}
            className={cn(
              "z-10 mx-1 my-px flex flex-col overflow-hidden rounded-[4px] border-2 px-2 text-[15px] leading-[1.35] text-ink no-underline hover:bg-highlight",
              visit.status === "completed" ? "border-leaf bg-room-green" : visit.isOverdue ? "border-sun bg-highlight" : "border-door bg-wall",
            )}
          >
            <span className="truncate font-semibold">
              {getHospitalTime(visit.scheduledAt)} {visit.patient.fullName}
            </span>
            {minutes > STEP && (
              <span className="flex items-center justify-between gap-2">
                <span className="truncate">{visit.isOverdue ? "Needs outcome" : STATUS_LABELS[visit.status]}</span>
                <CalendarSyncTag sync={visit.calendarSync} compact />
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
