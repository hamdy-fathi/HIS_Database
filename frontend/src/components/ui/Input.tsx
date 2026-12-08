import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type InputProps = React.ComponentProps<"input"> & {
  icon?: IconName; // a small icon inside the field, on the left, e.g. "phone"
};

// The look shared by every form control (Input, Select): border, focus ring, red when invalid.
export const formControlClasses = cn(
  "h-12 w-full rounded-[10px] border border-input-border bg-input text-[15px] text-ink",
  "transition-[border-color,box-shadow] duration-150 placeholder:text-muted hover:border-input-hover",
  "focus:border-primary focus:ring-4 focus:ring-ring focus:outline-none",
  "aria-invalid:border-danger aria-invalid:focus:ring-danger-soft",
);

// The label, hint and error live in FormField; this is only the control.
// aria-invalid (set by FormField when there is an error) turns the border red.
export function Input({ className, icon, ...props }: InputProps) {
  if (!icon) return <input className={cn(formControlClasses, "px-3.5", className)} {...props} />;

  return (
    <div className="relative">
      <Icon name={icon} className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-faint" />
      <input className={cn(formControlClasses, "pr-3.5 pl-11", className)} {...props} />
    </div>
  );
}
