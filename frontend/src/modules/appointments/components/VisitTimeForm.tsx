"use client"; // needs useActionState to show the errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import type { VisitTimeState } from "@/modules/appointments/actions";
import { FreeSlotPicker } from "@/modules/appointments/components/FreeSlotPicker";

type VisitTimeFormProps = {
  action: (state: VisitTimeState, formData: FormData) => Promise<VisitTimeState>; // already bound to its visit
  doctorId: number;
  today: string;
  lastDay: string;
  withNotes?: boolean; // a follow-up has its own notes; a moved visit keeps its old ones
  submitLabel: string;
  pendingLabel: string;
  purpose: string; // e.g. "to move this visit"
  cancelHref: string;
  cancelLabel: string;
};

const fieldLabels = { scheduledAt: "Time", notes: "Notes" };

// A new time with the same doctor: moving a visit, or booking its follow-up.
export function VisitTimeForm({ action, doctorId, today, lastDay, withNotes = false, submitLabel, pendingLabel, purpose, cancelHref, cancelLabel }: VisitTimeFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(action, { errors: {} });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose={purpose} />
      <FreeSlotPicker doctorId={doctorId} today={today} lastDay={lastDay} error={errors.scheduledAt} />
      {withNotes && (
        <FormField name="notes" label="Notes" optional hint="What the visit is for, or what to bring." error={errors.notes}>
          <Textarea name="notes" maxLength={2000} rows={3} />
        </FormField>
      )}
      <FormActions submitLabel={submitLabel} pendingLabel={pendingLabel} isPending={isPending} cancelHref={cancelHref} cancelLabel={cancelLabel} />
    </form>
  );
}
