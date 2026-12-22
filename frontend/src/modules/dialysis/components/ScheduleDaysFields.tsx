import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { DayPicker } from "@/modules/dialysis/components/DayPicker";
import type { DayOfWeek } from "@/modules/dialysis/types";
import { SESSION_START_TIMES, type ScheduleDaysFieldErrors } from "@/modules/dialysis/validation";

export const SCHEDULE_DAYS_LABELS = { days: "Days", startTime: "Start time", startDate: "First day" };

type ScheduleDaysFieldsProps = {
  defaultDays: DayOfWeek[];
  today: string;
  lastDay: string; // the latest first day the API takes
  daysHint: string;
  errors: ScheduleDaysFieldErrors;
};

// The days, start time and first day of a schedule from a doctor's decision, in a two-column grid:
// the staff's form and the patient's own.
export function ScheduleDaysFields({ defaultDays, today, lastDay, daysHint, errors }: ScheduleDaysFieldsProps) {
  return (
    <>
      <DayPicker defaultDays={defaultDays} hint={daysHint} error={errors.days} className="sm:col-span-2" />
      <FormField name="startTime" label={SCHEDULE_DAYS_LABELS.startTime} error={errors.startTime}>
        <Select name="startTime" defaultValue="08:00" required>
          {SESSION_START_TIMES.map((time) => (
            <option key={time}>{time}</option>
          ))}
        </Select>
      </FormField>
      <FormField name="startDate" label={SCHEDULE_DAYS_LABELS.startDate} error={errors.startDate}>
        <Input name="startDate" type="date" min={today} max={lastDay} defaultValue={today} required />
      </FormField>
    </>
  );
}
