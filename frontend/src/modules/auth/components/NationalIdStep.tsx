import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";

type NationalIdStepProps = {
  nationalId: string;
  error?: string;
  isPending: boolean;
  hint: string; // where the code goes
};

// The first step of the forms that start from a national ID: the ID, and a button that texts a code.
export function NationalIdStep({ nationalId, error, isPending, hint }: NationalIdStepProps) {
  return (
    <div className="flex flex-col gap-5">
      <FormField name="nationalId" label="National ID" hint={hint} error={error}>
        <Input name="nationalId" defaultValue={nationalId} required inputMode="numeric" maxLength={14} autoComplete="off" />
      </FormField>
      <Button type="submit" size="large" disabled={isPending} className="mt-1 w-full">
        {isPending ? "Sending the code…" : "Text me a code"}
      </Button>
    </div>
  );
}
