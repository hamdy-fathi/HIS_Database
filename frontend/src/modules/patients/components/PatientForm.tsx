"use client"; // needs useActionState to show validation errors

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { PatientFormState } from "@/modules/patients/actions";
import { DateOfBirthField } from "@/modules/patients/components/DateOfBirthField";
import { PhotoField } from "@/modules/patients/components/PhotoField";
import { BLOOD_TYPES, type PatientInput } from "@/modules/patients/types";
import type { PatientField, PatientFieldErrors } from "@/modules/patients/validation";

const emptyPatientInput: PatientInput = {
  fullName: "",
  nationalId: "",
  sex: "",
  dateOfBirth: "",
  phone: "",
  address: null,
  emergencyPhone: null,
  bloodType: null,
};

const fieldLabels: Record<PatientField, string> = {
  fullName: "Full name",
  nationalId: "National ID",
  sex: "Sex",
  dateOfBirth: "Date of birth",
  phone: "Phone",
  address: "Address",
  emergencyPhone: "Emergency phone",
  bloodType: "Blood type",
  photo: "Photo",
};

type PatientFormProps = {
  action: (state: PatientFormState, formData: FormData) => Promise<PatientFormState>;
  submitLabel: string;
  cancelHref: string;
  initialValues?: PatientInput;
  initialErrors?: PatientFieldErrors; // edit only: e.g. the photo failed when the patient was registered
  currentPhotoUrl?: string | null; // edit only: the photo already saved
  returnPage?: number; // edit only: the list page to go back to after saving
  recordName?: string; // edit only: shown in the Save bar once the identity plate has scrolled away
};

type FormSectionProps = {
  number: string; // "01"
  title: string;
  description: string;
  children: React.ReactNode;
};

// One numbered group of fields. Sections are divided by a hairline inside the form's card.
function FormSection({ number, title, description, children }: FormSectionProps) {
  return (
    <section className="flex flex-col gap-5.5 border-t border-line p-5 first-of-type:border-t-0 sm:p-7">
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-sm font-extrabold text-primary-text font-stretch-expanded"
        >
          {number}
        </span>
        <div>
          <h2 className="text-[17px] leading-snug font-bold text-ink">{title}</h2>
          <p className="text-sm text-muted">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export function PatientForm({
  action,
  submitLabel,
  cancelHref,
  initialValues = emptyPatientInput,
  initialErrors = {},
  currentPhotoUrl,
  returnPage = 1,
  recordName,
}: PatientFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    errors: initialErrors,
    values: initialValues,
  });
  // The name as it is typed, so the photo tile shows the patient's initials straight away.
  const [typedName, setTypedName] = useState(initialValues.fullName);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const errorFields = Object.keys(state.errors) as PatientField[];

  // After a failed save, move the focus to the list of problems so it is read out and seen first.
  useEffect(() => {
    if (errorFields.length > 0) errorSummaryRef.current?.focus();
  }, [state, errorFields.length]);

  // After an action React resets the form to its defaultValues, so they come from `state`:
  // that way a failed save keeps what the user typed. noValidate: the server's messages are
  // shown inline instead of the browser's bubbles.
  // No overflow-hidden on this card: it would stop the Save bar from sticking to the screen.
  return (
    <form
      action={formAction}
      noValidate
      className="animate-rise rounded-[18px] border border-line bg-surface shadow-card [animation-delay:80ms]"
    >
      <input type="hidden" name="returnPage" value={returnPage} />

      {errorFields.length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          className="m-5 mb-0 animate-rise rounded-[14px] border border-danger-border bg-danger-soft px-4.5 py-4 text-ink focus:outline-none sm:m-7 sm:mb-0"
        >
          <p className="flex items-center gap-2 font-bold text-danger-text">
            <Icon name="alert" className="size-[18px]" />
            Fix {errorFields.length === 1 ? "1 field" : `${errorFields.length} fields`} to save this patient:
          </p>
          <ul className="mt-2.5 list-disc space-y-1 pl-6 text-sm">
            {errorFields.map((field) => (
              <li key={field}>
                <a href={`#${field}`} className="font-bold text-ink underline">
                  {fieldLabels[field]}
                </a>
                : {state.errors[field]}
              </li>
            ))}
          </ul>
        </div>
      )}

      <FormSection number="01" title="Personal details" description="Check the date of birth against the patient's ID card.">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField name="fullName" label="Full name" error={state.errors.fullName}>
            <Input
              name="fullName"
              icon="user"
              defaultValue={state.values.fullName}
              onChange={(event) => setTypedName(event.target.value)}
              required
              maxLength={150}
              autoComplete="off"
            />
          </FormField>
          <FormField name="nationalId" label="National ID" hint="14 digits" error={state.errors.nationalId}>
            <Input
              name="nationalId"
              icon="idCard"
              defaultValue={state.values.nationalId}
              required
              inputMode="numeric"
              maxLength={14}
              autoComplete="off"
            />
          </FormField>
          <FormField name="sex" label="Sex" error={state.errors.sex}>
            <Select name="sex" defaultValue={state.values.sex} required>
              <option value="" disabled>
                Choose…
              </option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </Select>
          </FormField>
          <FormField name="bloodType" label="Blood type" optional error={state.errors.bloodType}>
            <Select name="bloodType" defaultValue={state.values.bloodType ?? ""}>
              <option value="">Unknown</option>
              {BLOOD_TYPES.map((bloodType) => (
                <option key={bloodType} value={bloodType}>
                  {bloodType}
                </option>
              ))}
            </Select>
          </FormField>
          <DateOfBirthField defaultValue={state.values.dateOfBirth} error={state.errors.dateOfBirth} />
        </div>
      </FormSection>

      <FormSection number="02" title="Contact" description="How the department reaches the patient.">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField name="phone" label="Phone" hint="For example 010 1234 5678" error={state.errors.phone}>
            <Input name="phone" type="tel" icon="phone" defaultValue={state.values.phone} required autoComplete="off" />
          </FormField>
          <FormField name="emergencyPhone" label="Emergency phone" optional error={state.errors.emergencyPhone}>
            <Input
              name="emergencyPhone"
              type="tel"
              icon="phone"
              defaultValue={state.values.emergencyPhone ?? ""}
              autoComplete="off"
            />
          </FormField>
          <FormField name="address" label="Address" optional error={state.errors.address} className="sm:col-span-2">
            <Input name="address" icon="pin" defaultValue={state.values.address ?? ""} maxLength={255} autoComplete="off" />
          </FormField>
        </div>
      </FormSection>

      <FormSection number="03" title="Photo" description="Lets staff confirm they have the right person.">
        <PhotoField patientName={typedName} currentPhotoUrl={currentPhotoUrl} error={state.errors.photo} />
      </FormSection>

      {/* Stays at the bottom of the screen while scrolling, so Save is always in reach. */}
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2.5 rounded-b-[18px] border-t border-line bg-surface-2 px-5 py-3.5 sm:px-7">
        {recordName && (
          <p className="mr-auto hidden min-w-0 truncate text-sm text-ink-2 sm:block">
            Editing <span className="font-bold">{recordName}</span>
          </p>
        )}
        <Link href={cancelHref} className={getButtonClasses({ variant: "quiet" })}>
          Cancel
        </Link>
        <Button type="submit" disabled={isPending}>
          <Icon name="check" className="size-[18px]" />
          {isPending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
