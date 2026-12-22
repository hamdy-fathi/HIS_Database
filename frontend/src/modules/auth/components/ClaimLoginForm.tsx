"use client"; // needs useActionState for the two steps and the errors

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { claimLoginAction, resendClaimCodeAction, type PhoneCodeState } from "@/modules/auth/actions";
import { CodeStep } from "@/modules/auth/components/CodeStep";
import { NationalIdStep } from "@/modules/auth/components/NationalIdStep";
import { PasswordFields } from "@/modules/auth/components/PasswordFields";

const initialState: PhoneCodeState = { step: "nationalId", nationalId: "", email: "", errors: {} };

const fieldLabels = { code: "Code", email: "Email", password: "Password", passwordAgain: "Password again" };

// A patient already on file gets a login: their national ID first, then the code texted to the
// phone the hospital has for them, with the email and password they will sign in with.
export function ClaimLoginForm() {
  const [state, formAction, isPending] = useActionState(claimLoginAction, initialState);

  if (state.step === "nationalId") {
    return (
      <form action={formAction} noValidate aria-busy={isPending}>
        <NationalIdStep
          nationalId={state.nationalId}
          error={state.errors.nationalId}
          isPending={isPending}
          hint="We text a code to the phone number the hospital has on file for you."
        />
      </form>
    );
  }

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate aria-busy={isPending} className="flex flex-col gap-5">
      <input type="hidden" name="nationalId" value={state.nationalId} />
      <FormErrorSummary errors={state.errors} labels={fieldLabels} purpose="to get your login" />
      <CodeStep
        sentTo={
          <>
            If national ID {state.nationalId} is on file without a login, we texted a 6-digit code to the phone we have
            for it. <a href="/claim-login" className="font-semibold text-ink underline">Use another ID</a>
          </>
        }
        error={state.errors.code}
        sendCode={resendClaimCodeAction}
      />
      <FormField name="email" label="Email" hint="You will sign in with it" error={state.errors.email}>
        <Input name="email" type="email" defaultValue={state.email} required autoComplete="username" />
      </FormField>
      <PasswordFields errors={state.errors} />
      <Button type="submit" size="large" disabled={isPending} className="mt-1 w-full">
        {isPending ? "Making your login…" : "Get my login"}
      </Button>
    </form>
  );
}
