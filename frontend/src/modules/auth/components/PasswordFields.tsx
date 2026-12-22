import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { LoginFieldErrors } from "@/modules/auth/validation";

type PasswordFieldsProps = {
  errors: LoginFieldErrors;
};

// A new password, typed twice. Used wherever a login is made: registration, reception, admin forms.
export function PasswordFields({ errors }: PasswordFieldsProps) {
  return (
    <>
      <FormField name="password" label="Password" hint="At least 8 characters" error={errors.password}>
        <Input name="password" type="password" autoComplete="new-password" required maxLength={128} />
      </FormField>
      <FormField name="passwordAgain" label="Password again" error={errors.passwordAgain}>
        <Input name="passwordAgain" type="password" autoComplete="new-password" required maxLength={128} />
      </FormField>
    </>
  );
}
