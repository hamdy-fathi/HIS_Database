"use client"; // shows when the doctor is taken as the date and doctor change

import { useEffect, useState } from "react";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { addMinutesToTime, formatDuration, isRealIsoDate } from "@/lib/dates";
import { getBusyTimesAction } from "@/modules/appointments/actions";
import type { BusyTime } from "@/modules/appointments/types";
import { VISIT_LENGTHS, type BookingFieldErrors, type VisitTimeValues } from "@/modules/appointments/validation";

type VisitTimeFieldsProps = {
  doctorId: number | null; // null until a doctor is chosen
  values: VisitTimeValues;
  errors: BookingFieldErrors;
  today: string; // the earliest date that can be chosen
  movingAppointmentId?: number; // when rescheduling: the visit's own time doesn't count as taken
};

// Every quarter of an hour from 8:00 to 21:45.
const START_TIMES = Array.from({ length: 56 }, (_, index) => addMinutesToTime("08:00", index * 15));

// Date, time and length of a visit. Times the doctor is taken are marked, and the server checks
// again when the form is sent, in case someone else has just booked the same time.
export function VisitTimeFields({ doctorId, values, errors, today, movingAppointmentId }: VisitTimeFieldsProps) {
  const [date, setDate] = useState(values.date);
  const [busyTimes, setBusyTimes] = useState<BusyTime[] | null>(null);
  const canCheck = doctorId !== null && isRealIsoDate(date);

  useEffect(() => {
    if (!canCheck) return;
    let isCurrent = true;
    getBusyTimesAction(doctorId, date, movingAppointmentId).then((times) => isCurrent && setBusyTimes(times));
    return () => {
      isCurrent = false;
    };
  }, [canCheck, doctorId, date, movingAppointmentId]);

  const taken = canCheck ? busyTimes : null;
  const isTaken = (time: string) => taken?.some((busy) => busy.start <= time && time < busy.end) ?? false;

  return (
    <>
      <FormField name="date" label="Date" error={errors.date} className="lg:max-xl:col-span-2">
        <Input name="date" type="date" min={today} defaultValue={values.date} onChange={(event) => setDate(event.target.value)} required />
      </FormField>
      <div className="grid grid-cols-[1fr_1.25fr] gap-x-4 lg:max-xl:col-span-2">
        <FormField name="time" label="Time" error={errors.time} className={errors.time ? "col-span-2 mb-4" : undefined}>
          <Select name="time" defaultValue={values.time} required>
            <option value="">Choose</option>
            {START_TIMES.map((time) => (
              <option key={time} value={time}>
                {isTaken(time) ? `${time}, taken` : time}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField name="minutes" label="Length" error={errors.minutes} className={errors.time ? "col-span-2" : undefined}>
          <Select name="minutes" defaultValue={values.minutes} required>
            {VISIT_LENGTHS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {formatDuration(minutes)}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <p aria-live="polite" className="min-h-[1.45em] text-base text-muted sm:col-span-2">
        {!canCheck
          ? "Choose a doctor and a date to see when they are taken."
          : taken === null
            ? "Checking the doctor's day…"
            : taken.length === 0
              ? "The doctor has no other visits that day."
              : `Already taken that day: ${taken.map((busy) => `${busy.start} to ${busy.end}`).join(", ")}.`}
      </p>
    </>
  );
}
