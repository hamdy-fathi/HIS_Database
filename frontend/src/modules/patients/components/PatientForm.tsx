"use client"; // needs useActionState to show validation errors

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import type { PatientFormState } from "@/modules/patients/actions";
import { DateOfBirthField } from "@/modules/patients/components/DateOfBirthField";
import { PhotoField } from "@/modules/patients/components/PhotoField";
import type { PatientInput } from "@/modules/patients/types";
import type { PatientField } from "@/modules/patients/validation";

const emptyPatientInput: PatientInput = { fullName: "", dateOfBirth: "", phone: "", email: null };

const fieldLabels: Record<PatientField, string> = {
  fullName: "Full name",
  dateOfBirth: "Date of birth",
  phone: "Phone",
  email: "Email",
  photo: "Photo",
};

type PatientFormProps = {
  action: (state: PatientFormState, formData: FormData) => Promise<PatientFormState>;
  submitLabel: string;
  cancelHref: string;
  initialValues?: PatientInput;
  currentPhotoUrl?: string | null; // edit only: the photo already saved
  returnPage?: number; // edit only: the list page to go back to after saving
  returnQuery?: string;
  recordName?: string; // edit only: shown in the Save bar once the identity plate has scrolled away
};

type FormSectionProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

// One group of fields: a heading on the left, the fields on a white card on the right.
function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <section className="grid gap-4 lg:grid-cols-[15rem_1fr] lg:gap-8">
      <div>
        <h2 className="font-semibold text-slate-950">{title}</h2>
        <p className="text-sm text-slate-600">{description}</p>
      </div>
      <div className="space-y-5 rounded-xl bg-white p-6 shadow-card ring-1 ring-slate-900/5">{children}</div>
    </section>
  );
}

export function PatientForm({
  action,
  submitLabel,
  cancelHref,
  initialValues = emptyPatientInput,
  currentPhotoUrl,
  returnPage = 1,
  returnQuery = "",
  recordName,
}: PatientFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    errors: {},
    values: initialValues,
  });
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const errorFields = Object.keys(state.errors) as PatientField[];

  // After a failed save, move the focus to the list of problems so it is read out and seen first.
  useEffect(() => {
    if (errorFields.length > 0) errorSummaryRef.current?.focus();
  }, [state, errorFields.length]);

  // After an action React resets the form to its defaultValues, so they come from `state`:
  // that way a failed save keeps what the user typed. noValidate: the server's messages are
  // shown inline instead of the browser's bubbles.
  return (
    <form action={formAction} noValidate className="space-y-8">
      <input type="hidden" name="returnPage" value={returnPage} />
      <input type="hidden" name="returnQuery" value={returnQuery} />

      {errorFields.length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-red-900 ring-1 ring-red-200 focus:outline-none"
        >
          <p className="flex items-center gap-2 font-semibold">
            <Icon name="alert" className="text-red-600" />
            Fix {errorFields.length === 1 ? "1 field" : `${errorFields.length} fields`} to save this patient:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-9 text-sm">
            {errorFields.map((field) => (
              <li key={field}>
                <a href={`#${field}`} className="font-semibold underline">
                  {fieldLabels[field]}
                </a>
                : {state.errors[field]}
              </li>
            ))}
          </ul>
        </div>
      )}

      <FormSection title="Personal details" description="Check the date of birth against the patient's ID card.">
        <FormField name="fullName" label="Full name" error={state.errors.fullName}>
          <Input name="fullName" defaultValue={state.values.fullName} required maxLength={100} autoComplete="off" />
        </FormField>
        <DateOfBirthField defaultValue={state.values.dateOfBirth} error={state.errors.dateOfBirth} />
      </FormSection>

      <FormSection title="Contact" description="How the department reaches the patient.">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField name="phone" label="Phone" hint="For example +20 100 123 4567" error={state.errors.phone}>
            <Input name="phone" type="tel" defaultValue={state.values.phone} required autoComplete="off" />
          </FormField>
          <FormField name="email" label="Email" optional error={state.errors.email}>
            <Input name="email" type="email" defaultValue={state.values.email ?? ""} autoComplete="off" />
          </FormField>
        </div>
      </FormSection>

      <FormSection title="Photo" description="Lets staff confirm they have the right person.">
        <PhotoField
          patientName={state.values.fullName}
          currentPhotoUrl={currentPhotoUrl}
          error={state.errors.photo}
        />
      </FormSection>

      {/* Stays at the bottom of the screen while scrolling, so Save is always in reach. */}
      <div className="sticky bottom-0 z-10 bg-linear-to-t from-ground from-60% to-transparent pt-6 pb-4">
        <div className="flex items-center justify-end gap-3 rounded-xl bg-white px-4 py-3 shadow-raised ring-1 ring-slate-900/5">
          {recordName && (
            <p className="mr-auto hidden min-w-0 truncate text-slate-600 sm:block">
              Editing <span className="font-semibold text-slate-950">{recordName}</span>
            </p>
          )}
          <Link href={cancelHref} className={getButtonClasses({ variant: "quiet" })}>
            Cancel
          </Link>
          <Button type="submit" disabled={isPending}>
            <Icon name="check" className="size-4" />
            {isPending ? "Saving…" : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
