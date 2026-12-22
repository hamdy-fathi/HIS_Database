"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PhotoField } from "@/components/ui/PhotoField";
import { Textarea } from "@/components/ui/Textarea";
import { DOCTOR_AGE } from "@/lib/person-validation";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { saveDoctorAction } from "@/modules/doctors/actions";
import type { DoctorInput } from "@/modules/doctors/types";
import { EMPLOYEE_FIELD_LABELS, EmployeeFields } from "@/modules/staff/components/EmployeeFields";

type DoctorFormProps = {
  doctorId: number | null; // null: a new doctor
  values: DoctorInput | null;
  photoUrl: string | null;
  cancelHref: string;
};

const fieldLabels = {
  ...EMPLOYEE_FIELD_LABELS,
  photo: "Photo",
  specialty: "Specialty",
  bio: "Bio",
  googleCalendarId: "Google calendar ID",
};

// What only admins see of a doctor, then what everyone sees on their profile.
export function DoctorForm({ doctorId, values, photoUrl, cancelHref }: DoctorFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(saveDoctorAction.bind(null, doctorId), { errors: {} });
  const submitLabel = doctorId === null ? "Add doctor" : "Save changes";

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to save this doctor" />

      <FormColumns>
        <div className="flex flex-col gap-9">
          <EmployeeFields values={values} errors={errors} ageLimits={DOCTOR_AGE} needsPassword={doctorId === null} />
        </div>
        <fieldset className="flex flex-col gap-5">
          <legend className="mb-4 font-display text-2xl font-bold">On their profile</legend>
          <PhotoField personName={values?.fullName ?? ""} currentPhotoUrl={photoUrl} error={errors.photo} />
          <FormField name="specialty" label={fieldLabels.specialty} error={errors.specialty}>
            <Input name="specialty" defaultValue={values?.specialty} required maxLength={100} autoComplete="off" />
          </FormField>
          <FormField
            name="bio"
            label={fieldLabels.bio}
            optional
            hint="Two or three sentences for patients."
            error={errors.bio}
            className="flex-1"
          >
            <Textarea name="bio" defaultValue={values?.bio ?? ""} maxLength={1000} className="flex-1" />
          </FormField>
          <FormField
            name="googleCalendarId"
            label={fieldLabels.googleCalendarId}
            optional
            hint="In Google Calendar: Settings, then Integrate calendar. Their visits go to this calendar once the sync is live."
            error={errors.googleCalendarId}
          >
            <Input name="googleCalendarId" defaultValue={values?.googleCalendarId ?? ""} maxLength={255} autoComplete="off" spellCheck={false} />
          </FormField>
          <FormActions submitLabel={submitLabel} pendingLabel="Saving…" isPending={isPending} cancelHref={cancelHref} className="pt-2" />
        </fieldset>
      </FormColumns>
    </form>
  );
}
