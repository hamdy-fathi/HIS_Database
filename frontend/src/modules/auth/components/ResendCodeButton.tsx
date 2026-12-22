"use client"; // sends a new code without sending the form, and says whether it went

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";

type ResendCodeButtonProps = {
  sendCode: (formData: FormData) => Promise<string | null>; // reads the phone or national ID from the form; returns the problem
};

// For a text message that never came, or a code typed wrong too often. Reads the form it sits in,
// so a corrected phone number gets the new code.
export function ResendCodeButton({ sendCode }: ResendCodeButtonProps) {
  const [result, setResult] = useState<{ error: string | null } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form;
    if (!form) return;
    const formData = new FormData(form);
    startTransition(async () => setResult({ error: await sendCode(formData) }));
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button variant="quiet" size="small" disabled={isPending} onClick={handleClick}>
        {isPending ? "Sending…" : "Send a new code"}
      </Button>
      {result?.error ? (
        <ErrorMessage>{result.error}</ErrorMessage>
      ) : (
        <p role="status" className="text-base text-muted">
          {result && !isPending && "A new code is on its way."}
        </p>
      )}
    </div>
  );
}
