import { cn } from "@/lib/cn";

// The look shared by every form control (Input, Select): a 2px border, a mustard ring on focus,
// red when invalid. Square-ish corners, like the rest of the building.
export const formControlClasses = cn(
  "h-13 w-full rounded-[4px] border-2 border-field-line bg-page px-4 text-lg text-ink",
  "transition-[border-color,outline-color] duration-150 placeholder:text-muted hover:border-ink",
  "focus:border-ink focus:outline-4 focus:outline-offset-0 focus:outline-sun",
  "aria-invalid:border-danger",
);

type InputProps = React.ComponentProps<"input">;

// The label, hint and error live in FormField; this is only the control.
// aria-invalid (set by FormField when there is an error) turns the border red.
export function Input({ className, ...props }: InputProps) {
  return <input className={cn(formControlClasses, className)} {...props} />;
}
