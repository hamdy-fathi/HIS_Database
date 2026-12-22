"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { getHospitalDate, getHospitalTime } from "@/lib/dates";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { rescheduleOperationAction } from "@/modules/operations/actions";

type RescheduleOperationFormProps = {
  operationId: number;
  patientId: number;
  scheduledAt: string; // the time it has now
  today: string;
  lastDay: string; // the API takes a time at most a year ahead
  cancelHref: string;
};

const fieldLabels = { date: "Date", time: "Start time" };

// The API's move of an operation, for reception and the admin, until its time comes.
export function RescheduleOperationForm({ operationId, patientId, scheduledAt, today, lastDay, cancelHref }: RescheduleOperationFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(rescheduleOperationAction.bind(null, operationId, patientId), {
    errors: {},
  });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to move this operation" />
      <FormColumns>
        <div className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2">
          <FormField name="date" label={fieldLabels.date} error={errors.date}>
            <Input name="date" type="date" min={today} max={lastDay} defaultValue={getHospitalDate(scheduledAt)} required />
          </FormField>
          <FormField name="time" label={fieldLabels.time} error={errors.time}>
            <Input name="time" type="time" defaultValue={getHospitalTime(scheduledAt)} required />
          </FormField>
        </div>
        <div className="flex flex-col gap-6">
          <Notice icon="clock">
            The team and the patient see the new time in the patient&apos;s record. Only a doctor of the team can record
            the outcome.
          </Notice>
          <FormActions submitLabel="Move operation" pendingLabel="Moving…" isPending={isPending} cancelHref={cancelHref} />
        </div>
      </FormColumns>
    </form>
  );
}
