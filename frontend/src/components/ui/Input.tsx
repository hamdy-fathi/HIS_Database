import { cn } from "@/lib/cn";

type InputProps = React.ComponentProps<"input">;

// The look shared by every form control (Input, Select): border, focus ring, red when invalid.
export const formControlClasses = cn(
  "w-full rounded-lg border border-slate-300 bg-white text-base text-slate-900 shadow-xs",
  "transition-[border-color,box-shadow] duration-150 placeholder:text-slate-500 hover:border-slate-400",
  "focus:border-primary-500 focus:ring-4 focus:ring-primary-100 focus:outline-none",
  "aria-invalid:border-red-500 aria-invalid:focus:ring-red-100",
);

// The label, hint and error live in FormField; this is only the control.
// aria-invalid (set by FormField when there is an error) turns the border red.
export function Input({ className, type, ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        formControlClasses,
        type === "file"
          ? "p-1.5 file:mr-3 file:h-9 file:cursor-pointer file:rounded-md file:border-0 file:bg-primary-50 file:px-3 file:font-semibold file:text-primary-800 hover:file:bg-primary-100"
          : "h-11 px-3.5",
        className,
      )}
      {...props}
    />
  );
}
