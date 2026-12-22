"use client"; // needs useActionState for the two steps and the errors

import Link from "next/link";
import { useActionState } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { Notice } from "@/components/ui/Notice";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { resendPasswordResetCodeAction, resetPasswordAction, type PhoneCodeState } from "@/modules/auth/actions";
import { CodeStep } from "@/modules/auth/components/CodeStep";
import { NationalIdStep } from "@/modules/auth/components/NationalIdStep";
import { PasswordFields } from "@/modules/auth/components/PasswordFields";

const initialState: PhoneCodeState = { step: "nationalId", nationalId: "", email: "", errors: {} };

const fieldLabels = { code: "Code", password: "New password", passwordAgain: "Password again" };

// A forgotten password, for everyone with a login: the national ID, then the code texted to the
// phone on file and a new password. Every device is signed out, so they sign in again after.
export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, initialState);

  if (state.step === "done") {
    return (
      <div className="flex animate-rise flex-col gap-5">
        <Notice icon="check">
          <p role="status" className="text-lg">
            Your password is changed. Sign in with the new one, on this and every other device.</p>
        </Notice>
        <Link href="/login" className={getButtonClasses({ size: "large" })}>
          Sign in
        </Link>
      </div>
    );
  }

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
      <FormErrorSummary errors={state.errors} labels={fieldLabels} purpose="to change your password" />
      <CodeStep
        sentTo={
          <>
            If national ID {state.nationalId} has a login, we texted a 6-digit code to the phone we have for it.{" "}
            <a href="/forgot-password" className="font-semibold text-ink underline">Use another ID</a>
          </>
        }
        error={state.errors.code}
        sendCode={resendPasswordResetCodeAction}
      />
      <PasswordFields errors={state.errors} />
      <Button type="submit" size="large" disabled={isPending} className="mt-1 w-full">
        {isPending ? "Saving…" : "Save new password"}
      </Button>
    </form>
  );
}
