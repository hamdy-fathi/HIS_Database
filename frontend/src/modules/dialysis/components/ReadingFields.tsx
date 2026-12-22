import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { SessionReadings } from "@/modules/dialysis/types";
import type { SessionFieldErrors } from "@/modules/dialysis/validation";

type ReadingFieldsProps = {
  moment: "pre" | "post"; // before or after the session
  readings: SessionReadings;
  errors: SessionFieldErrors;
};

// Weight and blood pressure at one end of the session. The two sets sit side by side,
// so the change from before to after is easy to check.
export function ReadingFields({ moment, readings, errors }: ReadingFieldsProps) {
  const weight = `${moment}WeightKg` as const;
  const systolic = `${moment}BpSystolic` as const;
  const diastolic = `${moment}BpDiastolic` as const;

  return (
    <fieldset className="flex min-w-0 flex-col gap-4 rounded-[4px] bg-zebra p-4 sm:p-5">
      <legend className="float-left mb-1 font-display text-2xl font-bold">{moment === "pre" ? "Before" : "After"}</legend>
      <FormField name={weight} label="Weight, kg" error={errors[weight]} className="clear-both">
        <Input name={weight} inputMode="decimal" defaultValue={readings[weight] ?? ""} autoComplete="off" required />
      </FormField>
      <FormField name={systolic} label="Blood pressure, upper" error={errors[systolic]}>
        <Input name={systolic} inputMode="numeric" defaultValue={readings[systolic] ?? ""} autoComplete="off" required />
      </FormField>
      <FormField name={diastolic} label="Blood pressure, lower" error={errors[diastolic]}>
        <Input name={diastolic} inputMode="numeric" defaultValue={readings[diastolic] ?? ""} autoComplete="off" required />
      </FormField>
    </fieldset>
  );
}
