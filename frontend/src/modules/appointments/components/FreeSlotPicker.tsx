"use client"; // loads the chosen doctor's free times a week at a time

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { addDays, formatWeekdayDate, getHospitalTime } from "@/lib/dates";
import { getFreeWeekAction } from "@/modules/appointments/actions";
import { legendClasses, radioClasses, tileClasses } from "@/modules/appointments/components/choice-tile";
import type { FreeDay, FreeSlot } from "@/modules/appointments/types";

type FreeSlotPickerProps = {
  doctorId: number | null; // null until a doctor is chosen. Give the picker key={doctorId}, so it starts again
  today: string; // the hospital's date: the first day that can be shown
  lastDay: string; // the last day the API books
  error?: string;
  onChoose?: (slot: FreeSlot | null) => void; // for a summary beside the picker
};

const DAYS_SHOWN = 7;
const emptyClasses = "rounded-[4px] bg-zebra px-4 py-6 text-muted";

// A day, then one of the times the doctor is still free that day, as the API offers them
// (GET /doctors/{id}/free-times). Nothing is typed, so a taken time can't be asked for; the API
// checks once more when the form is sent. Sends the chosen time as "scheduledAt".
export function FreeSlotPicker({ doctorId, today, lastDay, error, onChoose }: FreeSlotPickerProps) {
  const [weekStart, setWeekStart] = useState(today);
  const [week, setWeek] = useState<{ key: string; days: FreeDay[] } | null>(null);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [chosenSlot, setChosenSlot] = useState<string | null>(null);
  const key = `${doctorId}-${weekStart}`;

  useEffect(() => {
    if (doctorId === null) return;
    let isCurrent = true;
    getFreeWeekAction(doctorId, weekStart).then((days) => isCurrent && setWeek({ key: `${doctorId}-${weekStart}`, days }));
    return () => {
      isCurrent = false;
    };
  }, [doctorId, weekStart]);

  // An answer for another doctor or week is never shown, and a time someone else took is dropped.
  const days = doctorId !== null && week?.key === key ? week.days : null;
  const day = days?.find(({ date, slots }) => date === chosenDate && slots.length > 0) ?? days?.find(({ slots }) => slots.length > 0);
  const slot = day?.slots.find(({ startsAt }) => startsAt === chosenSlot) ?? null;

  function choose(next: FreeSlot | null) {
    setChosenSlot(next?.startsAt ?? null);
    onChoose?.(next);
  }

  function moveWeek(step: number) {
    setWeekStart(addDays(weekStart, step * DAYS_SHOWN));
    choose(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <fieldset>
        <legend className={cn(legendClasses, "flex w-full items-center justify-between gap-3")}>
          Day
          <span className="flex gap-2 font-sans text-base">
            <Button variant="quiet" size="small" onClick={() => moveWeek(-1)} disabled={weekStart <= today} aria-label="Earlier days">
              <Icon name="chevronLeft" />
            </Button>
            <Button
              variant="quiet"
              size="small"
              onClick={() => moveWeek(1)}
              disabled={addDays(weekStart, DAYS_SHOWN) > lastDay}
              aria-label="Later days"
            >
              <Icon name="chevronRight" />
            </Button>
          </span>
        </legend>
        {doctorId === null ? (
          <p className={emptyClasses}>Choose a doctor to see their free days.</p>
        ) : days === null ? (
          <p role="status" className={emptyClasses}>
            Looking up the free times…
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 2xl:grid-cols-7">
            {days.map(({ date, slots }) => (
              <div key={date} className={cn(tileClasses, "px-3 py-2.5 leading-snug", slots.length > 0 ? "hover:bg-zebra" : "opacity-60")}>
                <p id={`day-${date}`}>
                  <span className="block font-semibold">{date === today ? "Today" : formatWeekdayDate(date)}</span>
                  <span className="text-base">{slots.length > 0 ? `${slots.length} free` : "Nothing free"}</span>
                </p>
                <input
                  type="radio"
                  name="freeDay"
                  checked={date === day?.date}
                  disabled={slots.length === 0}
                  onChange={() => {
                    setChosenDate(date);
                    choose(null);
                  }}
                  aria-labelledby={`day-${date}`}
                  className={radioClasses}
                />
              </div>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset id="scheduledAt" tabIndex={-1} aria-describedby={error && "scheduledAt-error"} className="focus:outline-none">
        <legend className={legendClasses}>Time</legend>
        {day ? (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {day.slots.map((free) => (
              <label key={free.startsAt} className={cn(tileClasses, "grid h-12 place-items-center font-semibold tabular-nums hover:bg-zebra")}>
                {getHospitalTime(free.startsAt)}
                <input
                  type="radio"
                  name="scheduledAt"
                  value={free.startsAt}
                  checked={free.startsAt === slot?.startsAt}
                  onChange={() => choose(free)}
                  className={radioClasses}
                />
              </label>
            ))}
          </div>
        ) : (
          <p className={emptyClasses}>
            {days && days.length > 0
              ? "Nothing is free on these days. Look at later days."
              : "The free times of the chosen day appear here."}
          </p>
        )}
        {error && (
          <div className="mt-2">
            <ErrorMessage id="scheduledAt-error">{error}</ErrorMessage>
          </div>
        )}
      </fieldset>
    </div>
  );
}
