"use client"; // needs useActionState to show validation errors

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { contactDetails } from "@/config/contact";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { registerAccountAction, resendSignUpCodeAction, type RegistrationState } from "@/modules/auth/actions";
import { CodeStep } from "@/modules/auth/components/CodeStep";
import { PasswordFields } from "@/modules/auth/components/PasswordFields";
import { PERSON_FIELD_LABELS, PersonFields } from "@/modules/auth/components/PersonFields";
import { BLOOD_TYPES } from "@/modules/patients/types";

const initialState: RegistrationState = {
  step: "details",
  errors: {},
  values: {
    fullName: "",
    nationalId: "",
    sex: "",
    dateOfBirth: "",
    phone: "",
    address: null,
    emergencyPhone: null,
    bloodType: null,
    email: "",
  },
};

const fieldLabels = {
  ...PERSON_FIELD_LABELS,
  emergencyPhone: "Emergency phone",
  address: "Address",
  bloodType: "Blood type",
  email: "Email",
  password: "Password",
  passwordAgain: "Password again",
  code: "Code",
};

type RegisterFormProps = {
  usesPhoneCode: boolean; // the API texts a code to the phone first; mock mode registers in one step
};

// A new patient registers themselves: who they are, how they will sign in, then (on the API) the code
// texted to their phone. The fields stay open while the code is asked for, so a slip can be fixed.
export function RegisterForm({ usesPhoneCode }: RegisterFormProps) {
  const [state, formAction, isPending] = useActionState(registerAccountAction, initialState);
  const { isOnFile, ...errors } = state.errors;
  const isAskingForCode = usesPhoneCode && state.step === "code";
  const sendsCode = usesPhoneCode && !isAskingForCode;
  const submitLabel = sendsCode ? (isPending ? "Sending the code…" : "Text me a code") : isPending ? "Registering…" : "Register";

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate aria-busy={isPending} className="flex flex-col gap-6">
      <input type="hidden" name="step" value={isAskingForCode ? "verify" : "request"} />
      {isOnFile ? (
        <Notice icon="idCard" className="border-2 border-sun bg-page">
          <p role="alert" className="text-lg">
            <span className="block font-semibold">You already have a record with us.</span>
            {usesPhoneCode ? (
              <>
                This national ID is on file, so you can&apos;t register again.{" "}
                <Link href="/claim-login" className="font-semibold text-ink underline">
                  Get your login for it
                </Link>{" "}
                with your national ID instead.
              </>
            ) : (
              <>
                This national ID is on file, so you can&apos;t register again. Ask reception to create your login: bring
                your ID card, or call {contactDetails.phone}.
              </>
            )}
          </p>
        </Notice>
      ) : (
        <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to register" />
      )}

      <fieldset className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <legend className="mb-2 font-display text-2xl font-bold">About you</legend>
        <PersonFields values={state.values} errors={errors} isSelf />
        <FormField name="emergencyPhone" label="Emergency phone" optional hint="Someone we can call for you" error={errors.emergencyPhone}>
          <Input name="emergencyPhone" type="tel" defaultValue={state.values.emergencyPhone ?? ""} autoComplete="off" />
        </FormField>
        <FormField name="address" label="Address" optional error={errors.address} className="lg:col-span-2">
          <Input name="address" defaultValue={state.values.address ?? ""} maxLength={255} autoComplete="street-address" />
        </FormField>
        <FormField name="bloodType" label="Blood type" optional error={errors.bloodType}>
          <Select name="bloodType" defaultValue={state.values.bloodType ?? ""}>
            <option value="">I don&apos;t know</option>
            {BLOOD_TYPES.map((bloodType) => (
              <option key={bloodType} value={bloodType}>
                {bloodType}
              </option>
            ))}
          </Select>
        </FormField>
      </fieldset>

      <fieldset className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <legend className="mb-2 font-display text-2xl font-bold">Your sign-in</legend>
        <FormField name="email" label="Email" error={errors.email} className="sm:max-lg:col-span-2">
          <Input name="email" type="email" defaultValue={state.values.email} required autoComplete="username" />
        </FormField>
        <PasswordFields errors={errors} />
      </fieldset>

      {isAskingForCode && (
        <fieldset>
          <legend className="mb-3 font-display text-2xl font-bold">Your phone</legend>
          <CodeStep
            sentTo={
              <>
                We texted a 6-digit code to <span className="font-semibold whitespace-nowrap">{state.values.phone}</span>.
                Type it here to finish.
              </>
            }
            error={errors.code}
            sendCode={resendSignUpCodeAction}
          />
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button type="submit" size="large" disabled={isPending} className="max-sm:w-full">
          {submitLabel}
        </Button>
        {sendsCode && (
          <p className="max-w-[45ch] text-base text-muted">We text a code to your phone, to check the number is yours.</p>
        )}
      </div>
    </form>
  );
}
