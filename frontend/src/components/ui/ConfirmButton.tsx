"use client"; // opens the confirmation dialog

import { useActionState, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { SubmitButton } from "@/components/ui/SubmitButton";

export type ConfirmState = { error: string | null };

type ConfirmButtonProps = {
  label: string; // the button, and the "yes" inside the dialog, e.g. "Cancel visit"
  ariaLabel?: string; // when the button needs to say which one, e.g. "Delete Blood results.pdf"
  keepLabel: string; // the safe choice, e.g. "Keep visit"
  pendingLabel: string; // e.g. "Cancelling…"
  title: string; // the question, e.g. "Cancel this visit?"
  size?: "medium" | "small";
  action: (state: ConfirmState, formData: FormData) => Promise<ConfirmState>; // already bound to its record
  children: React.ReactNode; // what will happen, in the dialog
};

// A button for something that can't be undone: it asks first. The safe choice has the focus,
// so pressing Enter by habit never confirms. If the action refuses, the reason shows in the dialog.
export function ConfirmButton({ label, ariaLabel, keepLabel, pendingLabel, title, size, action, children }: ConfirmButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, formAction] = useActionState(action, { error: null });

  return (
    <>
      <Button variant="dangerQuiet" size={size} aria-label={ariaLabel} onClick={() => dialogRef.current?.showModal()}>
        {label}
      </Button>
      <Dialog dialogRef={dialogRef} title={title}>
        {children}
        {state.error && <ErrorMessage boxed>{state.error}</ErrorMessage>}
        <form action={formAction} className="mt-1 flex flex-wrap gap-3">
          <Button variant="quiet" onClick={() => dialogRef.current?.close()} autoFocus>
            {keepLabel}
          </Button>
          <SubmitButton variant="danger" pendingLabel={pendingLabel}>
            {label}
          </SubmitButton>
        </form>
      </Dialog>
    </>
  );
}
