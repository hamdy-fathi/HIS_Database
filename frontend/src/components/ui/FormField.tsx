import { cloneElement, type ReactElement } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";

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
  children: ReactElement<FieldControlProps>; // the control itself, e.g. <Input name="phone" />
};

// Label, control, hint and error in one place. The control is given its id and the
// aria attributes here, so screen readers read the hint and error with the field.
export function FormField({ name, label, hint, error, optional = false, children }: FormFieldProps) {
  const hintId = hint ? `${name}-hint` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="flex items-baseline gap-2 text-sm font-semibold text-slate-800">
        {label}
        {optional && <span className="font-normal text-slate-500">Optional</span>}
      </label>
      {cloneElement(children, {
        id: name,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      {hint && (
        <div id={hintId} className="text-sm text-slate-600">
          {hint}
        </div>
      )}
      {error && <ErrorMessage id={errorId}>{error}</ErrorMessage>}
    </div>
  );
}
