"use client"; // needs useFormStatus to know when its form is being sent

import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/Button";

type SubmitButtonProps = Omit<React.ComponentProps<typeof Button>, "type"> & {
  pendingLabel: string; // shown while the form is being sent, e.g. "Deleting…"
};

// A submit button that disables itself and says what is happening while its form is sent.
export function SubmitButton({ pendingLabel, children, disabled, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending || disabled} {...props}>
      {pending ? pendingLabel : children}
    </Button>
  );
}
