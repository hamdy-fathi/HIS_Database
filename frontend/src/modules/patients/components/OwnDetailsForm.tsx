"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PhotoField } from "@/components/ui/PhotoField";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { saveMyDetailsAction } from "@/modules/patients/actions";
import type { Patient } from "@/modules/patients/types";

type OwnDetailsFormProps = {
  patient: Pick<Patient, "fullName" | "phone" | "emergencyPhone" | "address" | "photoUrl">;
};

const fieldLabels = { photo: "Photo", phone: "Phone", emergencyPhone: "Emergency phone", address: "Address" };

// What a patient may change about themselves: their photo, and how the department reaches them.
export function OwnDetailsForm({ patient }: OwnDetailsFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(saveMyDetailsAction, { errors: {} });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-5">
      <h2 className="font-display text-3xl font-bold">What you can change</h2>
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to save your details" />
      <PhotoField personName={patient.fullName} currentPhotoUrl={patient.photoUrl} error={errors.photo} />
      <FormField name="phone" label={fieldLabels.phone} hint="For example 010 1234 5678" error={errors.phone}>
        <Input name="phone" type="tel" defaultValue={patient.phone} required autoComplete="tel" />
      </FormField>
      <FormField name="emergencyPhone" label={fieldLabels.emergencyPhone} optional hint="Someone we may call if you can't answer." error={errors.emergencyPhone}>
        <Input name="emergencyPhone" type="tel" defaultValue={patient.emergencyPhone ?? ""} autoComplete="off" />
      </FormField>
      <FormField name="address" label={fieldLabels.address} optional error={errors.address}>
        <Input name="address" defaultValue={patient.address ?? ""} maxLength={255} autoComplete="street-address" />
      </FormField>
      <FormActions submitLabel="Save my details" pendingLabel="Saving…" isPending={isPending} cancelHref="/my-record" className="pt-2" />
    </form>
  );
}
