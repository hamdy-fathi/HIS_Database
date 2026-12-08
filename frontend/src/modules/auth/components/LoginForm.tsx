"use client"; // needs useActionState to show the login error, and state for "show password"

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormField } from "@/components/ui/FormField";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { logInAction, type LogInState } from "@/modules/auth/actions";

const initialState: LogInState = { error: null, email: "" };

// Used on the login page and on the landing page.
export function LoginForm() {
  const [state, formAction, isPending] = useActionState(logInAction, initialState);
  const [isPasswordShown, setIsPasswordShown] = useState(false);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <FormField name="email" label="Staff email">
        <Input name="email" type="email" icon="mail" autoComplete="username" defaultValue={state.email} required />
      </FormField>

      <div className="relative">
        <FormField name="password" label="Password">
          <Input
            name="password"
            type={isPasswordShown ? "text" : "password"}
            icon="lock"
            autoComplete="current-password"
            required
            className="pr-13"
          />
        </FormField>
        <button
          type="button"
          onClick={() => setIsPasswordShown((shown) => !shown)}
          aria-label={isPasswordShown ? "Hide password" : "Show password"}
          aria-pressed={isPasswordShown}
          className="absolute right-0.5 bottom-0.5 flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-ghost-hover hover:text-ink"
        >
          <Icon name={isPasswordShown ? "eyeOff" : "eye"} className="size-[18px]" />
        </button>
      </div>

      {state.error && <ErrorMessage boxed>{state.error}</ErrorMessage>}

      <Button type="submit" size="large" disabled={isPending} className="mt-1 w-full">
        {isPending ? "Signing in…" : "Sign in"}
        <Icon name="arrowRight" className="size-[18px] transition-transform duration-200 group-hover:translate-x-0.5" />
      </Button>
    </form>
  );
}
