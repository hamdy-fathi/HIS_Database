"use client"; // the days and times follow the chosen doctor

import { useActionState, useState } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { formatWeekdayDate } from "@/lib/dates";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { bookOwnVisitAction } from "@/modules/appointments/actions";
import type { DoctorFreeTimes } from "@/modules/appointments/types";
import { formatDoctorName } from "@/modules/doctors/types";

type OwnVisitFormProps = {
  freeTimes: DoctorFreeTimes[];
  initialDoctorId: number | null;
};

const fieldLabels = { doctorId: "Doctor", date: "Day", time: "Time", notes: "Reason" };

const legendClasses = "mb-3 font-display text-2xl font-bold";
// A radio button drawn as a tile: the input covers it, so all of it can be pressed.
const tileClasses =
  "relative rounded-[4px] border-2 border-field-line transition-colors has-checked:border-sign has-checked:bg-sign has-checked:text-on-sign has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus";
const radioClasses = "absolute inset-0 size-full cursor-pointer appearance-none focus-visible:outline-none disabled:cursor-not-allowed";

// Doctor, day, then one of the half hours that doctor still has free. Nothing is typed, so a time
// that isn't free can't be asked for; the server checks it once more.
export function OwnVisitForm({ freeTimes, initialDoctorId }: OwnVisitFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(bookOwnVisitAction, { errors: {} });
  const [doctorId, setDoctorId] = useState(initialDoctorId);
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const [chosenTime, setChosenTime] = useState<string | null>(null);

  const chosen = freeTimes.find(({ doctor }) => doctor.id === doctorId);
  const day = chosen?.days.find(({ date, times }) => date === chosenDate && times.length > 0);
  const time = day?.times.find((free) => free === chosenTime); // gone when someone else has just taken it

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to book this visit" />

      <fieldset id="doctorId" aria-describedby={errors.doctorId && "doctorId-error"}>
        <legend className={legendClasses}>Doctor</legend>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
          {freeTimes.map(({ doctor, days }) => {
            const firstDay = days.find(({ times }) => times.length > 0);
            return (
              <div key={doctor.id} className={cn(tileClasses, "flex items-center gap-3.5 px-3.5 py-3", firstDay ? "hover:bg-zebra" : "opacity-60")}>
                <PersonPhoto photoUrl={doctor.photoUrl} name={doctor.fullName} />
                <p id={`doctor-${doctor.id}`} className="min-w-0 leading-snug">
                  <span className="block font-semibold">{formatDoctorName(doctor)}</span>
                  <span className="block text-base">{doctor.specialty}</span>
                  <span className="block text-base">
                    {firstDay ? `Free from ${formatWeekdayDate(firstDay.date)}` : "Nothing free this week"}
                  </span>
                </p>
                <input
                  type="radio"
                  name="doctorId"
                  value={doctor.id}
                  checked={doctor.id === doctorId}
                  disabled={!firstDay}
                  onChange={() => setDoctorId(doctor.id)}
                  aria-labelledby={`doctor-${doctor.id}`}
                  data-doctor-choice
                  className={radioClasses}
                />
              </div>
            );
          })}
        </div>
        {errors.doctorId && <ErrorMessage id="doctorId-error">{errors.doctorId}</ErrorMessage>}
      </fieldset>

      <FormColumns>
        <div className="flex flex-col gap-8">
          <fieldset id="date" aria-describedby={errors.date && "date-error"}>
            <legend className={legendClasses}>Day</legend>
            {chosen ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {chosen.days.map(({ date, times }) => (
                  <div key={date} className={cn(tileClasses, "px-3 py-2.5 leading-snug", times.length > 0 ? "hover:bg-zebra" : "opacity-60")}>
                    <p id={`day-${date}`}>
                      <span className="block font-semibold">{formatWeekdayDate(date)}</span>
                      <span className="text-base">{times.length > 0 ? `${times.length} free` : "Full"}</span>
                    </p>
                    <input
                      type="radio"
                      name="date"
                      value={date}
                      checked={date === day?.date}
                      disabled={times.length === 0}
                      onChange={() => setChosenDate(date)}
                      aria-labelledby={`day-${date}`}
                      className={radioClasses}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-[4px] bg-zebra px-4 py-6 text-muted">Choose a doctor to see their days.</p>
            )}
            {errors.date && <ErrorMessage id="date-error">{errors.date}</ErrorMessage>}
          </fieldset>

          <fieldset id="time" aria-describedby={errors.time && "time-error"}>
            <legend className={legendClasses}>Time</legend>
            {day ? (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {day.times.map((free) => (
                  <label key={free} className={cn(tileClasses, "grid h-12 place-items-center font-semibold hover:bg-zebra")}>
                    {free}
                    <input
                      type="radio"
                      name="time"
                      value={free}
                      checked={free === time}
                      onChange={() => setChosenTime(free)}
                      className={radioClasses}
                    />
                  </label>
                ))}
              </div>
            ) : (
              <p className="rounded-[4px] bg-zebra px-4 py-6 text-muted">
                {chosen ? "Choose a day to see its free times." : "The free times of that day appear here."}
              </p>
            )}
            {errors.time && (
              <div className="mt-2">
                <ErrorMessage id="time-error">{errors.time}</ErrorMessage>
              </div>
            )}
          </fieldset>
        </div>

        <div className="flex flex-col gap-5">
          <section aria-labelledby="summary-title" aria-live="polite">
            <h2 id="summary-title" className={legendClasses}>
              Your visit
            </h2>
            <p className="rounded-[4px] bg-zebra px-4 py-3.5">
              <span className="block font-semibold">{chosen ? formatDoctorName(chosen.doctor) : "No doctor chosen yet"}</span>
              {day && time ? `${formatWeekdayDate(day.date)} at ${time}, for 30 minutes` : <span className="text-muted">No time chosen yet</span>}
            </p>
          </section>
          <FormField
            name="notes"
            label="Reason for the visit"
            optional
            hint="Your doctor reads it before you come."
            error={errors.notes}
            className="flex-1"
          >
            <Textarea name="notes" maxLength={2000} rows={3} className="flex-1" />
          </FormField>
          <FormActions submitLabel="Book visit" pendingLabel="Booking…" isPending={isPending} cancelHref="/my-record" />
        </div>
      </FormColumns>
    </form>
  );
}
