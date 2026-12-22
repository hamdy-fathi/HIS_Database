import Link from "next/link";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type FormActionsProps = {
  submitLabel: string; // names exactly what happens, e.g. "Book visit"
  pendingLabel: string; // while it is being saved, e.g. "Booking…"
  isPending: boolean;
  cancelHref: string;
  cancelLabel?: string;
  className?: string;
};

// The end of a form: save it, or leave without saving. In a two-column form it closes the second
// column, where the last field is ("mt-auto" keeps it at the foot of the taller side).
export function FormActions({ submitLabel, pendingLabel, isPending, cancelHref, cancelLabel = "Cancel", className }: FormActionsProps) {
  return (
    <div className={cn("mt-auto flex flex-wrap gap-3", className)}>
      <Button type="submit" size="large" disabled={isPending}>
        {isPending ? pendingLabel : submitLabel}
      </Button>
      <Link href={cancelHref} className={getButtonClasses({ variant: "quiet", size: "large" })}>
        {cancelLabel}
      </Link>
    </div>
  );
}
