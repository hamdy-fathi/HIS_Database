"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { createPatientLoginAction } from "@/modules/auth/actions";
import { PasswordFields } from "@/modules/auth/components/PasswordFields";

type PatientLoginFormProps = {
  patientId: number;
};

const fieldLabels = { email: "Email", password: "Password", passwordAgain: "Password again" };

// The email and first password of a patient who is already on file.
export function PatientLoginForm({ patientId }: PatientLoginFormProps) {
  const [{ errors, email }, formAction, isPending] = useActionState(createPatientLoginAction.bind(null, patientId), {
    errors: {},
    email: "",
  });

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to create this login" />
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
        <FormField name="email" label={fieldLabels.email} hint="The patient's own email" error={errors.email} className="sm:max-lg:col-span-2">
          <Input name="email" type="email" defaultValue={email} required autoComplete="off" />
        </FormField>
        <PasswordFields errors={errors} />
      </div>
      <Button type="submit" size="large" disabled={isPending} className="self-start">
        {isPending ? "Creating…" : "Create login"}
      </Button>
    </form>
  );
}
