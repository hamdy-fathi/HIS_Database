import { cloneElement, type ReactElement } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { cn } from "@/lib/cn";

type FieldControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

type FormFieldProps = {
  name: string; // the control's name; also used as its id
  label: string;
  hint?: React.ReactNode;
  error?: string;
  optional?: boolean;
  className?: string; // e.g. "sm:col-span-2" to span a grid
  children: ReactElement<FieldControlProps>; // the control itself, e.g. <Input name="phone" />
};

// Label, control, error and hint in one place. The control is given its id and the
// aria attributes here, so screen readers read the hint and error with the field.
export function FormField({ name, label, hint, error, optional = false, className, children }: FormFieldProps) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={name} className="flex items-baseline gap-2 text-sm font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-muted">Optional</span>}
      </label>
      {cloneElement(children, {
        id: name,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      {error && <ErrorMessage id={errorId}>{error}</ErrorMessage>}
      {hint && (
        <div id={hintId} className="text-[13px] text-muted">
          {hint}
        </div>
      )}
    </div>
  );
}
