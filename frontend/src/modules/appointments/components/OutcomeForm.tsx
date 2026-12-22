"use client"; // needs useActionState to show the error and keep the text

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { completeAppointmentAction } from "@/modules/appointments/actions";

type OutcomeFormProps = {
  appointmentId: number;
};

// The doctor closes the visit by writing what came of it. A completed visit always has an outcome.
export function OutcomeForm({ appointmentId }: OutcomeFormProps) {
  const [state, formAction, isPending] = useActionState(completeAppointmentAction.bind(null, appointmentId), {
    error: null,
    outcome: "",
  });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col items-start gap-4">
      <FormField
        name="outcome"
        label="Outcome"
        hint="What you found and what happens next. The patient can read it."
        error={state.error ?? undefined}
        className="w-full"
      >
        <Textarea name="outcome" defaultValue={state.outcome} required maxLength={2000} rows={5} />
      </FormField>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Completing…" : "Complete visit"}
      </Button>
    </form>
  );
}
