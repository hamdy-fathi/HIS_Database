"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PhotoField } from "@/components/ui/PhotoField";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { saveOwnProfileAction } from "@/modules/doctors/actions";
import type { DoctorRecord } from "@/modules/doctors/types";
import { BIO_MAX_LENGTH } from "@/modules/doctors/validation";

type OwnProfileFormProps = {
  doctor: Pick<DoctorRecord, "fullName" | "phone" | "bio" | "photoUrl">;
};

const fieldLabels = { photo: "Photo", phone: "Phone", bio: "Bio" };

// What a doctor may change about themselves: the photo and bio patients see, and their phone.
export function OwnProfileForm({ doctor }: OwnProfileFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(saveOwnProfileAction, { errors: {} });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-5">
      <h2 className="font-display text-3xl font-bold">What you can change</h2>
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to save your profile" />
      <PhotoField personName={doctor.fullName} currentPhotoUrl={doctor.photoUrl} error={errors.photo} />
      <FormField name="phone" label={fieldLabels.phone} hint="Only the department's own people see it." error={errors.phone}>
        <Input name="phone" type="tel" defaultValue={doctor.phone} required autoComplete="tel" />
      </FormField>
      <FormField name="bio" label={fieldLabels.bio} optional hint="Two or three sentences for patients, on your public profile." error={errors.bio} className="flex-1">
        <Textarea name="bio" defaultValue={doctor.bio ?? ""} maxLength={BIO_MAX_LENGTH} className="flex-1" />
      </FormField>
      <Button type="submit" size="large" disabled={isPending} className="mt-auto self-start">
        {isPending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
