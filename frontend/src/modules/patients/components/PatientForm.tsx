"use client"; // needs useActionState to show validation errors, and the typed values for the record board

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { PatientFormState } from "@/modules/patients/actions";
import { DateOfBirthField } from "@/modules/patients/components/DateOfBirthField";
import { PhotoField } from "@/modules/patients/components/PhotoField";
import { ReceptionDesk } from "@/modules/patients/components/ReceptionDesk";
import { RecordPartMarker } from "@/modules/patients/components/RecordPartMarker";
import { getRecordCompleteness, RECORD_PARTS } from "@/modules/patients/record";
import { BLOOD_TYPES, type PatientInput } from "@/modules/patients/types";
import type { PatientDetailField, PatientField, PatientFieldErrors } from "@/modules/patients/validation";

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

const OPTIONAL_FIELDS: PatientDetailField[] = ["address", "emergencyPhone", "bloodType"];

type PatientFormProps = {
  action: (state: PatientFormState, formData: FormData) => Promise<PatientFormState>;
  submitLabel: string;
  cancelHref: string;
  header: React.ReactNode; // the page title, above the fields
  footer?: React.ReactNode; // edit only: e.g. the delete section
  initialValues?: PatientInput;
  initialErrors?: PatientFieldErrors; // edit only: e.g. the photo failed when the patient was registered
  currentPhotoUrl?: string | null; // edit only: the photo already saved
  patientId?: number; // edit only: the ID shown on the board's plate
  returnPage?: number; // edit only: the list page to go back to after saving
};

// The register and edit form, with the reception desk beside it. The record board on the desk's
// wall shows the record as it will be saved and fills in its kidney as each field becomes valid.
export function PatientForm({
  action,
  submitLabel,
  cancelHref,
  header,
  footer,
  initialValues = emptyPatientInput,
  initialErrors = {},
  currentPhotoUrl = null,
  patientId,
  returnPage = 1,
}: PatientFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    errors: initialErrors,
    values: initialValues,
  });
  const [draft, setDraft] = useState(initialValues);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const errorFields = Object.keys(state.errors) as PatientField[];
  const { recorded } = getRecordCompleteness(draft, { validate: true });
  const marker = (field: PatientDetailField) => (
    <RecordPartMarker recorded={recorded[RECORD_PARTS.findIndex((part) => part.field === field)]} />
  );

  // After a failed save, move the focus to the list of problems so it is read out and seen first.
  useEffect(() => {
    if (errorFields.length > 0) errorSummaryRef.current?.focus();
  }, [state, errorFields.length]);

  // Every change to a named field updates the draft the record board draws from.
  function handleChange(event: React.FormEvent<HTMLFormElement>) {
    const target = event.target as HTMLInputElement | HTMLSelectElement;
    if (!(target.name in emptyPatientInput)) return;
    const field = target.name as PatientDetailField;
    const value = target.value;
    setDraft((current) => ({ ...current, [field]: OPTIONAL_FIELDS.includes(field) ? value.trim() || null : value.trim() }));
  }

  // After an action React resets the form to its defaultValues, so they come from `state`:
  // that way a failed save keeps what the user typed. noValidate: the server's messages are
  // shown inline instead of the browser's bubbles.
  return (
    <div className="grid items-start gap-x-[4%] gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="min-w-0">
        {header}
        <form action={formAction} onChange={handleChange} noValidate className="flex animate-rise flex-col gap-6">
          <input type="hidden" name="returnPage" value={returnPage} />

          {errorFields.length > 0 && (
            <div
              ref={errorSummaryRef}
              tabIndex={-1}
              role="alert"
              className="animate-rise rounded-[4px] border-2 border-danger px-5 py-4 focus:outline-none"
            >
              <p className="font-semibold text-danger">
                Fix {errorFields.length === 1 ? "1 field" : `${errorFields.length} fields`} to save this patient:
              </p>
              <ul className="mt-2 list-disc space-y-0.5 pl-6 text-base">
                {errorFields.map((field) => (
                  <li key={field}>
                    <a href={`#${field}`} className="font-semibold text-ink underline">
                      {fieldLabels[field]}
                    </a>
                    : {state.errors[field]}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <FormField name="fullName" label="Full name" error={state.errors.fullName} marker={marker("fullName")}>
              <Input name="fullName" defaultValue={state.values.fullName} required maxLength={150} autoComplete="off" />
            </FormField>
            <FormField
              name="nationalId"
              label="National ID"
              hint="14 digits, as printed on the ID card"
              error={state.errors.nationalId}
              marker={marker("nationalId")}
            >
              <Input name="nationalId" defaultValue={state.values.nationalId} required inputMode="numeric" maxLength={14} autoComplete="off" />
            </FormField>
            <DateOfBirthField defaultValue={state.values.dateOfBirth} error={state.errors.dateOfBirth} marker={marker("dateOfBirth")} />
            <ChoiceGroup
              name="sex"
              label="Sex"
              options={[
                { value: "female", label: "Female" },
                { value: "male", label: "Male" },
              ]}
              defaultValue={state.values.sex}
              error={state.errors.sex}
              marker={marker("sex")}
            />
            <FormField name="phone" label="Phone" hint="For example 010 1234 5678" error={state.errors.phone} marker={marker("phone")}>
              <Input name="phone" type="tel" defaultValue={state.values.phone} required autoComplete="off" />
            </FormField>
            <FormField name="emergencyPhone" label="Emergency phone" optional error={state.errors.emergencyPhone} marker={marker("emergencyPhone")}>
              <Input name="emergencyPhone" type="tel" defaultValue={state.values.emergencyPhone ?? ""} autoComplete="off" />
            </FormField>
            <FormField name="address" label="Address" optional error={state.errors.address} marker={marker("address")}>
              <Input name="address" defaultValue={state.values.address ?? ""} maxLength={255} autoComplete="off" />
            </FormField>
            <FormField name="bloodType" label="Blood type" optional error={state.errors.bloodType} marker={marker("bloodType")}>
              <Select name="bloodType" defaultValue={state.values.bloodType ?? ""}>
                <option value="">Not recorded</option>
                {BLOOD_TYPES.map((bloodType) => (
                  <option key={bloodType} value={bloodType}>
                    {bloodType}
                  </option>
                ))}
              </Select>
            </FormField>
            <PhotoField
              patientName={draft.fullName}
              currentPhotoUrl={currentPhotoUrl}
              error={state.errors.photo}
              onPreviewChange={setPhotoPreview}
              className="sm:col-span-2"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button type="submit" size="large" disabled={isPending}>
              {isPending ? "Saving…" : submitLabel}
            </Button>
            <Link href={cancelHref} className={getButtonClasses({ variant: "quiet", size: "large" })}>
              Cancel
            </Link>
          </div>
        </form>
        {footer}
      </div>

      <ReceptionDesk draft={draft} photoUrl={photoPreview ?? currentPhotoUrl} patientId={patientId} isSaving={isPending} />
    </div>
  );
}
