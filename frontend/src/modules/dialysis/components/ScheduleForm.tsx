"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { addMinutesToTime, formatDuration } from "@/lib/dates";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { createScheduleAction } from "@/modules/dialysis/actions";
import { DayPicker } from "@/modules/dialysis/components/DayPicker";
import type { DayOfWeek } from "@/modules/dialysis/types";
import { SESSION_LENGTHS } from "@/modules/dialysis/validation";
import { formatDoctorName, type DoctorSummary } from "@/modules/doctors/types";
import { PatientPicker } from "@/modules/patients/components/PatientPicker";
import type { PatientSummary } from "@/modules/patients/types";

type ScheduleFormProps = {
  doctors: DoctorSummary[];
  patient: PatientSummary | null;
  doctorId: number | null;
  today: string;
  defaultDays: DayOfWeek[]; // the usual three-day pattern that includes today
  cancelHref: string;
};

const fieldLabels = {
  patientId: "Patient",
  doctorId: "Supervising doctor",
  days: "Days",
  startTime: "Start time",
  durationMinutes: "Length of a session",
  startDate: "First day",
  endDate: "Last day",
};

const START_TIMES = Array.from({ length: 27 }, (_, index) => addMinutesToTime("06:00", index * 30));

export function ScheduleForm({ doctors, patient, doctorId, today, defaultDays, cancelHref }: ScheduleFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(createScheduleAction, { errors: {} });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to create this schedule" />

      <FormColumns>
        <div className="flex flex-col gap-6">
          <PatientPicker chosen={patient} error={errors.patientId} />
          {patient && errors.patientId && <p className="font-semibold text-danger">{errors.patientId}</p>}
          <FormField name="doctorId" label={fieldLabels.doctorId} error={errors.doctorId}>
            <Select name="doctorId" defaultValue={doctorId ?? ""} required>
              <option value="">Choose a doctor</option>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {formatDoctorName(doctor)}, {doctor.specialty}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        <div className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2">
          <DayPicker defaultDays={defaultDays} error={errors.days} className="sm:col-span-2" />
          <FormField name="startTime" label={fieldLabels.startTime} error={errors.startTime}>
            <Select name="startTime" defaultValue="08:00" required>
              {START_TIMES.map((time) => (
                <option key={time}>{time}</option>
              ))}
            </Select>
          </FormField>
          <FormField name="durationMinutes" label={fieldLabels.durationMinutes} error={errors.durationMinutes}>
            <Select name="durationMinutes" defaultValue={240} required>
              {SESSION_LENGTHS.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {formatDuration(minutes)}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField name="startDate" label={fieldLabels.startDate} error={errors.startDate}>
            <Input name="startDate" type="date" min={today} defaultValue={today} required />
          </FormField>
          <FormField name="endDate" label={fieldLabels.endDate} optional hint="Leave empty when no end is planned." error={errors.endDate}>
            <Input name="endDate" type="date" min={today} />
          </FormField>
          <FormActions submitLabel="Create schedule" pendingLabel="Creating…" isPending={isPending} cancelHref={cancelHref} className="pt-2 sm:col-span-2" />
        </div>
      </FormColumns>
    </form>
  );
}
