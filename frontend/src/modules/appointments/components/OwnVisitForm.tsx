"use client"; // the free times follow the chosen doctor

import { useActionState, useState } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { Textarea } from "@/components/ui/Textarea";
import { cn } from "@/lib/cn";
import { formatDateTime } from "@/lib/dates";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { bookOwnVisitAction } from "@/modules/appointments/actions";
import { legendClasses, radioClasses, tileClasses } from "@/modules/appointments/components/choice-tile";
import { FreeSlotPicker } from "@/modules/appointments/components/FreeSlotPicker";
import type { FreeSlot } from "@/modules/appointments/types";
import { formatDoctorName, type Doctor } from "@/modules/doctors/types";

type OwnVisitFormProps = {
  doctors: Doctor[];
  initialDoctorId: number | null;
  today: string;
  lastDay: string;
};

const fieldLabels = { doctorId: "Doctor", scheduledAt: "Time", notes: "Reason" };

// Doctor, then a day and one of the times that doctor is still free. Who it is for comes from the
// session, so it is not on the form.
export function OwnVisitForm({ doctors, initialDoctorId, today, lastDay }: OwnVisitFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(bookOwnVisitAction, { errors: {} });
  const [doctorId, setDoctorId] = useState(doctors.some(({ id }) => id === initialDoctorId) ? initialDoctorId : null);
  const [slot, setSlot] = useState<FreeSlot | null>(null);
  const chosen = doctors.find(({ id }) => id === doctorId);

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to book this visit" />

      <fieldset id="doctorId" tabIndex={-1} aria-describedby={errors.doctorId && "doctorId-error"} className="focus:outline-none">
        <legend className={legendClasses}>Doctor</legend>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
          {doctors.map((doctor) => (
            <div key={doctor.id} className={cn(tileClasses, "flex items-center gap-3.5 px-3.5 py-3 hover:bg-zebra")}>
              <PersonPhoto photoUrl={doctor.photoUrl} name={doctor.fullName} />
              <p id={`doctor-${doctor.id}`} className="min-w-0 leading-snug">
                <span className="block font-semibold">{formatDoctorName(doctor)}</span>
                <span className="block text-base">{doctor.specialty}</span>
              </p>
              <input
                type="radio"
                name="doctorId"
                value={doctor.id}
                checked={doctor.id === doctorId}
                onChange={() => {
                  setDoctorId(doctor.id);
                  setSlot(null);
                }}
                aria-labelledby={`doctor-${doctor.id}`}
                className={radioClasses}
              />
            </div>
          ))}
        </div>
        {errors.doctorId && <ErrorMessage id="doctorId-error">{errors.doctorId}</ErrorMessage>}
      </fieldset>

      <FormColumns>
        <FreeSlotPicker key={doctorId} doctorId={doctorId} today={today} lastDay={lastDay} error={errors.scheduledAt} onChoose={setSlot} />

        <div className="flex flex-col gap-5">
          <section aria-labelledby="summary-title" aria-live="polite">
            <h2 id="summary-title" className={legendClasses}>
              Your visit
            </h2>
            <p className="rounded-[4px] bg-zebra px-4 py-3.5">
              <span className="block font-semibold">{chosen ? formatDoctorName(chosen) : "No doctor chosen yet"}</span>
              {slot ? `${formatDateTime(slot.startsAt)}, for 30 minutes` : <span className="text-muted">No time chosen yet</span>}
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
