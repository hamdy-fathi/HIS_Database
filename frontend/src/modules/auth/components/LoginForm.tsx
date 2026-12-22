"use client"; // needs useActionState to show the login error, and state for "show password"

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { logInAction, type LogInState } from "@/modules/auth/actions";

const initialState: LogInState = { error: null, email: "" };

// One form for everyone; the account's role decides where they land.
export function LoginForm() {
  const [state, formAction, isPending] = useActionState(logInAction, initialState);
  const [isPasswordShown, setIsPasswordShown] = useState(false);

  return (
    <form action={formAction} noValidate aria-busy={isPending} className="flex flex-col gap-5 short:gap-3">
      <FormField name="email" label="Email">
        <Input name="email" type="email" autoComplete="username" defaultValue={state.email} required />
      </FormField>

      <div className="relative">
        <FormField name="password" label="Password">
          <Input
            name="password"
            type={isPasswordShown ? "text" : "password"}
            autoComplete="current-password"
            required
            className="pr-20"
          />
        </FormField>
        <button
          type="button"
          onClick={() => setIsPasswordShown((shown) => !shown)}
          aria-label={isPasswordShown ? "Hide password" : "Show password"}
          aria-pressed={isPasswordShown}
          className="absolute right-1 bottom-1 flex h-11 cursor-pointer items-center rounded-[3px] px-3.5 text-base font-semibold text-ink transition-colors hover:bg-zebra"
        >
          {isPasswordShown ? "Hide" : "Show"}
        </button>
      </div>

      {state.error && <ErrorMessage boxed>{state.error}</ErrorMessage>}

      <Button type="submit" size="large" disabled={isPending} className="mt-1 w-full">
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
