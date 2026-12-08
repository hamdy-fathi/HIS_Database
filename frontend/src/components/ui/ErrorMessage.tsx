import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type ErrorMessageProps = {
  id?: string; // lets a field point at its error with aria-describedby
  boxed?: boolean; // a tinted box, for an error about the whole form (e.g. a failed sign-in)
  children: React.ReactNode;
};

// Errors are marked by icon and text as well as colour, so colour never carries the meaning alone.
export function ErrorMessage({ id, boxed = false, children }: ErrorMessageProps) {
  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "flex items-start gap-1.5 font-semibold text-danger-text",
        boxed
          ? "animate-rise items-center gap-2.5 rounded-xl border border-danger-border bg-danger-soft px-3.5 py-3 text-sm"
          : "text-[13px]",
      )}
    >
      <Icon name="alert" className={boxed ? "size-[18px]" : "mt-px size-[15px]"} />
      <span>{children}</span>
    </p>
  );
}
