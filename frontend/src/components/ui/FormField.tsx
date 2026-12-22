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
  marker?: React.ReactNode; // a small sign before the label, e.g. the record part this field fills
  className?: string; // e.g. "sm:col-span-2" to span a grid
  children: ReactElement<FieldControlProps>; // the control itself, e.g. <Input name="phone" />
};

// Label, control, error and hint in one place. The control is given its id and the
// aria attributes here, so screen readers read the hint and error with the field.
export function FormField({ name, label, hint, error, optional = false, marker, className, children }: FormFieldProps) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={name} className="flex items-center gap-2 font-semibold text-ink">
        {marker}
        {label}
        {optional && <span className="font-normal text-muted">optional</span>}
      </label>
      {cloneElement(children, {
        id: name,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      {hint && (
        <div id={hintId} className="text-base text-muted">
          {hint}
        </div>
      )}
      {error && <ErrorMessage id={errorId}>{error}</ErrorMessage>}
    </div>
  );
}
