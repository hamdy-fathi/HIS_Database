"use client"; // needs useActionState to show validation errors, and the chosen doctor to check their day

import { useActionState, useState } from "react";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { bookAppointmentAction, type BookingState } from "@/modules/appointments/actions";
import { BookingFreeTimes } from "@/modules/appointments/components/BookingFreeTimes";
import { VisitTimeFields } from "@/modules/appointments/components/VisitTimeFields";
import type { DoctorFreeTimes } from "@/modules/appointments/types";
import { formatDoctorName, type DoctorSummary } from "@/modules/doctors/types";
import { PatientPicker } from "@/modules/patients/components/PatientPicker";
import type { PatientSummary } from "@/modules/patients/types";

type BookingFormProps = {
  doctors: DoctorSummary[];
  freeTimes: DoctorFreeTimes[];
  patient: PatientSummary | null; // known already when booking from a profile or a visit
  doctorId: number | null;
  followUpOfId: number | null; // set: a follow-up of this visit, for the same patient
  today: string;
  cancelHref: string;
};

const fieldLabels = {
  patientId: "Patient",
  doctorId: "Doctor",
  type: "Kind of visit",
  date: "Date",
  time: "Time",
  minutes: "Length",
  notes: "Notes",
};

// Who and why on the left; when on the right, under the doctor's free times.
export function BookingForm({ doctors, freeTimes, patient, doctorId, followUpOfId, today, cancelHref }: BookingFormProps) {
  const initialState: BookingState = {
    errors: {},
    values: {
      patientId: patient ? String(patient.id) : "",
      doctorId: doctorId ? String(doctorId) : "",
      type: followUpOfId ? "follow_up" : "consultation",
      date: "",
      time: "",
      minutes: "30",
      notes: "",
    },
  };
  const [state, formAction, isPending] = useActionState(bookAppointmentAction.bind(null, followUpOfId), initialState);
  const [chosenDoctorId, setChosenDoctorId] = useState(state.values.doctorId);

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-7">
      <FormErrorSummary errors={state.errors} labels={fieldLabels} purpose="to book this visit" />

      <FormColumns>
        <div className="flex flex-col gap-6">
          <PatientPicker chosen={patient} isFixed={followUpOfId !== null} error={state.errors.patientId} />
          <div className="grid gap-x-6 gap-y-5 xl:grid-cols-2">
            <FormField name="doctorId" label="Doctor" error={state.errors.doctorId} className={followUpOfId === null ? undefined : "xl:col-span-2"}>
              <Select name="doctorId" value={chosenDoctorId} onChange={(event) => setChosenDoctorId(event.target.value)} required>
                <option value="">Choose a doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {formatDoctorName(doctor)}, {doctor.specialty}
                  </option>
                ))}
              </Select>
            </FormField>
            {followUpOfId === null && (
              <ChoiceGroup
                name="type"
                label="Kind of visit"
                options={[
                  { value: "consultation", label: "Consultation" },
                  { value: "follow_up", label: "Follow-up" },
                ]}
                defaultValue={state.values.type}
              />
            )}
          </div>
          <FormField
            name="notes"
            label="Notes"
            optional
            hint="Why the patient is coming, or what to bring."
            error={state.errors.notes}
            className="flex-1"
          >
            <Textarea name="notes" defaultValue={state.values.notes} maxLength={2000} rows={3} className="flex-1" />
          </FormField>
        </div>
        <div className="flex flex-col gap-6">
          <BookingFreeTimes freeTimes={freeTimes} doctorId={chosenDoctorId ? Number(chosenDoctorId) : null} />
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <VisitTimeFields
              doctorId={chosenDoctorId ? Number(chosenDoctorId) : null}
              values={state.values}
              errors={state.errors}
              today={today}
            />
          </div>
          <FormActions
            submitLabel={followUpOfId ? "Book follow-up" : "Book visit"}
            pendingLabel="Booking…"
            isPending={isPending}
            cancelHref={cancelHref}
          />
        </div>
      </FormColumns>
    </form>
  );
}
