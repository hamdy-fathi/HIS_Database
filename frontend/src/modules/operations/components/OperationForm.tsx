"use client"; // asks for the outcome only when the operation is completed, and shows errors

import { useActionState, useState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { getHospitalDate, getHospitalTime } from "@/lib/dates";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import type { DoctorSummary } from "@/modules/doctors/types";
import { saveOperationAction } from "@/modules/operations/actions";
import { TeamFields } from "@/modules/operations/components/TeamFields";
import { OPERATION_STATUS_LABELS } from "@/modules/operations/labels";
import { OPERATION_STATUSES, type Operation, type OperationStatus } from "@/modules/operations/types";
import { PatientPicker } from "@/modules/patients/components/PatientPicker";
import type { PatientSummary } from "@/modules/patients/types";

type OperationFormProps = {
  operation: Operation | null; // null: a new one
  patient: PatientSummary | null;
  doctors: DoctorSummary[];
  cancelHref: string;
};

const fieldLabels = {
  patientId: "Patient",
  name: "Operation",
  date: "Date",
  time: "Start time",
  team: "Team",
  status: "Status",
  outcome: "Outcome",
};

export function OperationForm({ operation, patient, doctors, cancelHref }: OperationFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(saveOperationAction.bind(null, operation?.id ?? null), { errors: {} });
  const [status, setStatus] = useState<OperationStatus>(operation?.status ?? "scheduled");
  const submitLabel = operation ? "Save changes" : "Add operation";
  // Sits in the shorter column: on the left when the patient is fixed, on the right under a new
  // operation's team, beside the open patient picker.
  const notesField = (
    <FormField name="notes" label="Notes" optional hint="For staff only" className="flex-1">
      <Textarea name="notes" defaultValue={operation?.notes ?? ""} maxLength={2000} rows={3} className="flex-1" />
    </FormField>
  );

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to save this operation" />

      <FormColumns>
        <div className="flex flex-col gap-6">
          <PatientPicker chosen={patient} isFixed={operation !== null} error={errors.patientId} />

          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <FormField name="name" label={fieldLabels.name} hint="For example AV fistula creation" error={errors.name} className="sm:col-span-2">
              <Input name="name" defaultValue={operation?.name} required maxLength={150} autoComplete="off" />
            </FormField>
            <FormField name="date" label={fieldLabels.date} error={errors.date}>
              <Input name="date" type="date" defaultValue={operation ? getHospitalDate(operation.scheduledAt) : ""} required />
            </FormField>
            <FormField name="time" label={fieldLabels.time} error={errors.time}>
              <Input name="time" type="time" defaultValue={operation ? getHospitalTime(operation.scheduledAt) : "09:00"} required />
            </FormField>
          </div>
          {operation && notesField}
        </div>
        <div className="flex flex-col gap-6">
          <TeamFields
            doctors={doctors}
            initialTeam={operation?.team.map(({ doctor, role }) => ({ doctorId: doctor.id, role })) ?? []}
            error={errors.team}
          />

          <FormField name="status" label={fieldLabels.status} error={errors.status} className="max-w-sm">
            <Select name="status" value={status} onChange={(event) => setStatus(event.target.value as OperationStatus)}>
              {OPERATION_STATUSES.map((option) => (
                <option key={option} value={option}>
                  {OPERATION_STATUS_LABELS[option]}
                </option>
              ))}
            </Select>
          </FormField>
          {status === "completed" && (
            <FormField
              name="outcome"
              label={fieldLabels.outcome}
              hint="What was done and how it went. The patient can read it."
              error={errors.outcome}
              className="animate-fade"
            >
              <Textarea name="outcome" defaultValue={operation?.outcome ?? ""} required maxLength={2000} />
            </FormField>
          )}
          {!operation && notesField}
          <FormActions submitLabel={submitLabel} pendingLabel="Saving…" isPending={isPending} cancelHref={cancelHref} />
        </div>
      </FormColumns>
    </form>
  );
}
