import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { DateOfBirthField } from "@/components/ui/DateOfBirthField";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { AgeLimits, Sex } from "@/lib/person-validation";

export type PersonValues = { fullName: string; nationalId: string; sex: Sex | ""; dateOfBirth: string; phone: string };

export const PERSON_FIELD_LABELS: Record<keyof PersonValues, string> = {
  fullName: "Full name",
  nationalId: "National ID",
  dateOfBirth: "Date of birth",
  sex: "Sex",
  phone: "Phone",
};

type PersonFieldsProps = {
  values: PersonValues;
  errors: Partial<Record<keyof PersonValues, string>>;
  ageLimits?: AgeLimits; // employees only
  isSelf?: boolean; // people filling in their own details: the browser may offer what it knows
};

// The five details everyone in HIS has, for the forms that make an account. (Staff register
// patients with PatientForm, which draws its record as the fields fill in.)
export function PersonFields({ values, errors, ageLimits, isSelf = false }: PersonFieldsProps) {
  return (
    <>
      <FormField name="fullName" label={PERSON_FIELD_LABELS.fullName} error={errors.fullName}>
        <Input name="fullName" defaultValue={values.fullName} required maxLength={150} autoComplete={isSelf ? "name" : "off"} />
      </FormField>
      <FormField name="nationalId" label={PERSON_FIELD_LABELS.nationalId} hint="14 digits, as printed on the ID card" error={errors.nationalId}>
        <Input name="nationalId" defaultValue={values.nationalId} required inputMode="numeric" maxLength={14} autoComplete="off" />
      </FormField>
      <DateOfBirthField defaultValue={values.dateOfBirth} error={errors.dateOfBirth} ageLimits={ageLimits} />
      <ChoiceGroup
        name="sex"
        label={PERSON_FIELD_LABELS.sex}
        options={[
          { value: "female", label: "Female" },
          { value: "male", label: "Male" },
        ]}
        defaultValue={values.sex}
        error={errors.sex}
      />
      <FormField name="phone" label={PERSON_FIELD_LABELS.phone} hint="For example 010 1234 5678" error={errors.phone}>
        <Input name="phone" type="tel" defaultValue={values.phone} required autoComplete={isSelf ? "tel" : "off"} />
      </FormField>
    </>
  );
}
