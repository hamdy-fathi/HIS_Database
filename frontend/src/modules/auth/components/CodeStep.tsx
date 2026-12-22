import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { ResendCodeButton } from "@/modules/auth/components/ResendCodeButton";

type CodeStepProps = {
  sentTo: React.ReactNode; // where the code went, e.g. "We texted a code to 010 1234 5678."
  error?: string;
  sendCode: (formData: FormData) => Promise<string | null>; // for "Send a new code"
};

// The second step of the forms that check a phone: where the code went, the box to type it in, and
// a way to get another. Used by registration, getting a login, and a forgotten password.
export function CodeStep({ sentTo, error, sendCode }: CodeStepProps) {
  return (
    <div className="flex animate-rise flex-col gap-4">
      <Notice icon="phone">
        <p role="status" className="text-lg">
          {sentTo}
        </p>
      </Notice>
      <FormField
        name="code"
        label="Code from the text message"
        hint="6 digits. It can take a minute to arrive."
        error={error}
        className="max-w-72"
      >
        <Input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required autoFocus />
      </FormField>
      <ResendCodeButton sendCode={sendCode} />
    </div>
  );
}
