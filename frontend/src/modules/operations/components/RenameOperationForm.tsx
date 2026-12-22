"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { renameOperationAction } from "@/modules/operations/actions";

type RenameOperationFormProps = {
  operationId: number;
  patientId: number;
  name: string; // the name it has now
};

const fieldLabels = { name: "Name of the operation" };

// The API's rename: reception, the admin and the doctors of the team, until the operation is recorded.
export function RenameOperationForm({ operationId, patientId, name }: RenameOperationFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(renameOperationAction.bind(null, operationId, patientId), { errors: {} });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-5">
      <h2 className="font-display text-2xl font-bold">Change the name</h2>
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to change the name" />
      <FormField name="name" label={fieldLabels.name} error={errors.name}>
        <Input name="name" defaultValue={name} maxLength={150} autoComplete="off" required />
      </FormField>
      <Button type="submit" variant="quiet" disabled={isPending} className="self-start">
        {isPending ? "Saving…" : "Save name"}
      </Button>
    </form>
  );
}
