import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { cn } from "@/lib/cn";

type ChoiceGroupProps = {
  name: string; // the radio buttons' name; also the id the error summary links to
  label: string;
  options: { value: string; label: string }[];
  defaultValue?: string;
  error?: string;
  marker?: React.ReactNode; // a small sign before the label, as in FormField
  className?: string;
};

// A few choices side by side, one of which is picked (e.g. Female | Male). Real radio buttons in a
// fieldset, so the keyboard and screen readers treat them as one question.
export function ChoiceGroup({ name, label, options, defaultValue, error, marker, className }: ChoiceGroupProps) {
  const errorId = error ? `${name}-error` : undefined;
  return (
    <fieldset className={cn("flex min-w-0 flex-col gap-1.5", className)} aria-describedby={errorId}>
      <legend className="mb-1.5 flex items-center gap-2 font-semibold text-ink">
        {marker}
        {label}
      </legend>
      <div
        id={name}
        tabIndex={-1}
        className={cn(
          "flex h-13 overflow-hidden rounded-[4px] border-2 focus:outline-none",
          error ? "border-danger" : "border-field-line",
        )}
      >
        {options.map((option, index) => (
          <label key={option.value} className={cn("flex flex-1 cursor-pointer", index > 0 && "border-l-2 border-field-line")}>
            <input
              type="radio"
              name={name}
              value={option.value}
              defaultChecked={defaultValue === option.value}
              className="peer sr-only"
            />
            <span className="flex flex-1 items-center justify-center font-semibold transition-colors peer-checked:bg-key peer-checked:text-on-key peer-focus-visible:outline-4 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-sun hover:bg-zebra peer-checked:hover:bg-key">
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {error && <ErrorMessage id={errorId}>{error}</ErrorMessage>}
    </fieldset>
  );
}
