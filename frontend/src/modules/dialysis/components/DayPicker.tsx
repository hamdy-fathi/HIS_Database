import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { cn } from "@/lib/cn";
import { getDayLabel } from "@/modules/dialysis/labels";
import { DAYS_OF_WEEK, type DayOfWeek } from "@/modules/dialysis/types";

type DayPickerProps = {
  defaultDays: DayOfWeek[];
  error?: string;
  hint?: string;
  className?: string;
};

// The weekdays of a schedule, as seven checkboxes that look like one strip of a calendar.
export function DayPicker({ defaultDays, error, hint = "Most patients come three days a week.", className }: DayPickerProps) {
  return (
    <fieldset className={cn("min-w-0", className)} aria-describedby={error ? "days-error" : "days-hint"}>
      <legend className="mb-1.5 font-semibold">Days</legend>
      <div
        id="days"
        tabIndex={-1}
        className={cn(
          "grid grid-cols-7 gap-0.5 overflow-hidden rounded-[4px] border-2 bg-field-line focus:outline-none",
          error ? "border-danger" : "border-field-line",
        )}
      >
        {DAYS_OF_WEEK.map((day) => (
          <label key={day} className="flex cursor-pointer bg-page">
            <input type="checkbox" name="days" value={day} defaultChecked={defaultDays.includes(day)} className="peer sr-only" />
            <span className="flex h-12 flex-1 items-center justify-center font-semibold max-sm:text-base transition-colors peer-checked:bg-key peer-checked:text-on-key peer-focus-visible:outline-4 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-sun hover:bg-zebra peer-checked:hover:bg-key">
              <span aria-hidden="true">{getDayLabel(day).slice(0, 3)}</span>
              <span className="sr-only">{getDayLabel(day)}</span>
            </span>
          </label>
        ))}
      </div>
      <p id="days-hint" className="mt-1.5 text-base text-muted">
        {hint}
      </p>
      {error && <ErrorMessage id="days-error">{error}</ErrorMessage>}
    </fieldset>
  );
}
