"use client"; // needs useActionState to show the login error

import { useActionState } from "react";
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

  return (
    <form action={formAction} noValidate className="space-y-5">
      <FormField name="email" label="Staff email">
        <Input name="email" type="email" autoComplete="username" defaultValue={state.email} required />
      </FormField>

      <FormField name="password" label="Password">
        <Input name="password" type="password" autoComplete="current-password" required />
      </FormField>

      {state.error && <ErrorMessage>{state.error}</ErrorMessage>}

      <Button type="submit" disabled={isPending} className="w-full">
        <Icon name="lock" className="size-4" />
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
