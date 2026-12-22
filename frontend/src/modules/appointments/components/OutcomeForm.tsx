"use client"; // needs useActionState to show the errors and keep the text

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { completeAppointmentAction } from "@/modules/appointments/actions";

type OutcomeFormProps = {
  appointmentId: number;
};

const fieldLabels = { outcome: "Outcome", pricePaid: "Paid", notes: "Notes" };

// The doctor closes the visit by writing what came of it, and what the patient paid.
// A completed visit always has an outcome.
export function OutcomeForm({ appointmentId }: OutcomeFormProps) {
  const [{ errors, values }, formAction, isPending] = useActionState(completeAppointmentAction.bind(null, appointmentId), {
    errors: {},
    values: { outcome: "", pricePaid: "", notes: "" },
  });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col items-start gap-4">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to complete this visit" />
      <FormField
        name="outcome"
        label="Outcome"
        hint="What you found and what happens next. The patient can read it."
        error={errors.outcome}
        className="w-full"
      >
        <Textarea name="outcome" defaultValue={values.outcome} required maxLength={5000} rows={5} />
      </FormField>
      <div className="grid w-full gap-x-6 gap-y-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <FormField name="pricePaid" label="Paid" optional hint="In Egyptian pounds" error={errors.pricePaid}>
          <Input name="pricePaid" inputMode="decimal" defaultValue={values.pricePaid} autoComplete="off" />
        </FormField>
        <FormField name="notes" label="Notes" optional hint="For staff. Replaces the booking notes." error={errors.notes}>
          <Input name="notes" defaultValue={values.notes} maxLength={2000} autoComplete="off" />
        </FormField>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Completing…" : "Complete visit"}
      </Button>
    </form>
  );
}
