"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { STAFF_AGE } from "@/lib/person-validation";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { saveStaffAction } from "@/modules/staff/actions";
import { EMPLOYEE_FIELD_LABELS, EmployeeFields } from "@/modules/staff/components/EmployeeFields";
import type { StaffInput } from "@/modules/staff/types";

type StaffFormProps = {
  staffId: number | null; // null: a new account
  values: StaffInput | null;
  cancelHref: string; // the staff list in mock mode; the doctors page on the real API, which has no list
};

export function StaffForm({ staffId, values, cancelHref }: StaffFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(saveStaffAction.bind(null, staffId), { errors: {} });
  const submitLabel = staffId === null ? "Add staff account" : "Save changes";

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={EMPLOYEE_FIELD_LABELS} purpose="to save this account" />
      <FormColumns>
        <EmployeeFields values={values} errors={errors} ageLimits={STAFF_AGE} needsPassword={staffId === null}>
          <FormActions submitLabel={submitLabel} pendingLabel="Saving…" isPending={isPending} cancelHref={cancelHref} className="sm:col-span-2" />
        </EmployeeFields>
      </FormColumns>
    </form>
  );
}
