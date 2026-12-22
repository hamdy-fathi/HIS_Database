"use client"; // needs useActionState to show the errors, and the chosen doctor to load their free times

import { useActionState, useState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { bookAppointmentAction } from "@/modules/appointments/actions";
import { FreeSlotPicker } from "@/modules/appointments/components/FreeSlotPicker";
import { formatDoctorName, type Doctor } from "@/modules/doctors/types";
import { PatientPicker } from "@/modules/patients/components/PatientPicker";
import type { PatientSummary } from "@/modules/patients/types";

type BookingFormProps = {
  doctors: Doctor[];
  patient: PatientSummary | null; // known already when booking from a profile or a visit
  doctorId: number | null;
  today: string;
  lastDay: string;
  cancelHref: string;
};

const fieldLabels = { patientId: "Patient", doctorId: "Doctor", notes: "Notes", scheduledAt: "Time" };

// Who and why on the left; when on the right, from the chosen doctor's free times.
export function BookingForm({ doctors, patient, doctorId, today, lastDay, cancelHref }: BookingFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(bookAppointmentAction, { errors: {} });
  const [chosenDoctorId, setChosenDoctorId] = useState(doctorId ? String(doctorId) : "");

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-7">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to book this visit" />

      <FormColumns>
        <div className="flex flex-col gap-6">
          <PatientPicker chosen={patient} error={errors.patientId} />
          <FormField name="doctorId" label="Doctor" error={errors.doctorId}>
            <Select name="doctorId" value={chosenDoctorId} onChange={(event) => setChosenDoctorId(event.target.value)} required>
              <option value="">Choose a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {formatDoctorName(doctor)}, {doctor.specialty}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField
            name="notes"
            label="Notes"
            optional
            hint="Why the patient is coming, or what to bring. A consultation takes 30 minutes."
            error={errors.notes}
            className="flex-1"
          >
            <Textarea name="notes" maxLength={2000} rows={3} className="flex-1" />
          </FormField>
        </div>
        <div className="flex flex-col gap-8">
          <FreeSlotPicker
            key={chosenDoctorId}
            doctorId={chosenDoctorId ? Number(chosenDoctorId) : null}
            today={today}
            lastDay={lastDay}
            error={errors.scheduledAt}
          />
          <FormActions submitLabel="Book visit" pendingLabel="Booking…" isPending={isPending} cancelHref={cancelHref} />
        </div>
      </FormColumns>
    </form>
  );
}
