import { cn } from "@/lib/cn";

type ErrorMessageProps = {
  id?: string; // lets a field point at its error with aria-describedby
  boxed?: boolean; // a bordered box, for an error about the whole form (e.g. a failed sign-in)
  children: React.ReactNode;
};

// Errors carry a "!" plate and words as well as colour, so colour never carries the meaning alone.
export function ErrorMessage({ id, boxed = false, children }: ErrorMessageProps) {
  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "flex items-start gap-2 font-semibold text-danger",
        boxed ? "animate-rise rounded-[4px] border-2 border-danger px-4 py-3 text-base" : "text-base",
      )}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[3px] bg-danger font-display text-sm leading-none font-bold text-page"
      >
        !
      </span>
      <span>{children}</span>
    </p>
  );
}
