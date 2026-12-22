"use client"; // the outcome's hint follows the result, and the errors show

import { useActionState, useState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { recordOperationResultAction } from "@/modules/operations/actions";

type OperationResultFormProps = {
  operationId: number;
  patientId: number;
  hasStarted: boolean; // the API completes an operation only once its time has come
  cancelHref: string;
};

const fieldLabels = { status: "What happened", outcome: "Outcome", notes: "Notes" };

// The API's "done / not done", for a doctor of the team. Either one ends the operation.
export function OperationResultForm({ operationId, patientId, hasStarted, cancelHref }: OperationResultFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(recordOperationResultAction.bind(null, operationId, patientId), {
    errors: {},
  });
  const [status, setStatus] = useState(hasStarted ? "completed" : "cancelled");

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-5">
      <h2 className="font-display text-2xl font-bold">Record what happened</h2>
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to record this operation" />
      <FormField
        name="status"
        label={fieldLabels.status}
        hint={hasStarted ? undefined : "It can be recorded as completed once its time has come."}
        error={errors.status}
      >
        <Select name="status" value={status} onChange={(event) => setStatus(event.target.value)}>
          {hasStarted && <option value="completed">Completed</option>}
          <option value="cancelled">Not done (cancelled)</option>
        </Select>
      </FormField>
      <FormField
        name="outcome"
        label={fieldLabels.outcome}
        optional={status !== "completed"}
        hint={status === "completed" ? "What was done and how it went. The patient can read it." : "Why it was not done. The patient can read it."}
        error={errors.outcome}
      >
        <Textarea name="outcome" maxLength={2000} />
      </FormField>
      <FormField name="notes" label={fieldLabels.notes} optional hint="For staff only" error={errors.notes} className="flex-1">
        <Textarea name="notes" maxLength={2000} rows={3} className="flex-1" />
      </FormField>
      <FormActions submitLabel="Save result" pendingLabel="Saving…" isPending={isPending} cancelHref={cancelHref} />
    </form>
  );
}
