import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { AgeLimits } from "@/lib/person-validation";
import { PasswordFields } from "@/modules/auth/components/PasswordFields";
import { PERSON_FIELD_LABELS, PersonFields } from "@/modules/auth/components/PersonFields";
import type { StaffInput } from "@/modules/staff/types";
import type { StaffFieldErrors } from "@/modules/staff/validation";

type EmployeeFieldsProps = {
  values: StaffInput | null; // null: a new account
  errors: StaffFieldErrors;
  ageLimits: AgeLimits; // STAFF_AGE or DOCTOR_AGE
  needsPassword: boolean; // only a new account sets one here
  children?: React.ReactNode; // after the last field, e.g. the form's buttons
};

export const EMPLOYEE_FIELD_LABELS: Record<keyof StaffInput | "password" | "passwordAgain", string> = {
  ...PERSON_FIELD_LABELS,
  salary: "Monthly salary",
  email: "Email",
  password: "Password",
  passwordAgain: "Password again",
};

const emptyPerson = { fullName: "", nationalId: "", sex: "", dateOfBirth: "", phone: "" } as const;

// Two groups of fields, for doctors too: who they are, then their pay and how they sign in.
export function EmployeeFields({ values, errors, ageLimits, needsPassword, children }: EmployeeFieldsProps) {
  return (
    <>
      {/* The phone is the fifth of five fields, so it takes the last row to itself. */}
      <fieldset className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2 sm:[&>:last-child]:col-span-2">
        <legend className="mb-4 font-display text-2xl font-bold">Personal details</legend>
        <PersonFields values={values ?? emptyPerson} errors={errors} ageLimits={ageLimits} />
      </fieldset>
      <fieldset className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2">
        <legend className="mb-4 font-display text-2xl font-bold">Pay and sign-in</legend>
        <FormField
          name="salary"
          label={EMPLOYEE_FIELD_LABELS.salary}
          hint="EGP. Only admins see it."
          error={errors.salary}
          className="sm:col-span-2"
        >
          <Input name="salary" inputMode="decimal" defaultValue={values?.salary} required autoComplete="off" />
        </FormField>
        <FormField name="email" label={EMPLOYEE_FIELD_LABELS.email} error={errors.email} className="sm:col-span-2">
          <Input name="email" type="email" defaultValue={values?.email} required autoComplete="off" />
        </FormField>
        {needsPassword && <PasswordFields errors={errors} />}
        {children}
      </fieldset>
    </>
  );
}
