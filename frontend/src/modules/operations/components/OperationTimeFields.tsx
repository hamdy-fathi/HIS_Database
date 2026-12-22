import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";

type OperationTimeFieldsProps = {
  today: string;
  lastDay: string; // the API takes a time at most a year ahead
  defaultDate?: string;
  defaultTime?: string;
  errors: { date?: string; time?: string };
};

export const OPERATION_TIME_LABELS = { date: "Date", time: "Start time" };

// The day and start time of an operation: booked from a decision (by reception or the patient), or moved.
export function OperationTimeFields({ today, lastDay, defaultDate, defaultTime = "09:00", errors }: OperationTimeFieldsProps) {
  return (
    <>
      <FormField name="date" label={OPERATION_TIME_LABELS.date} error={errors.date}>
        <Input name="date" type="date" min={today} max={lastDay} defaultValue={defaultDate} required />
      </FormField>
      <FormField name="time" label={OPERATION_TIME_LABELS.time} error={errors.time}>
        <Input name="time" type="time" defaultValue={defaultTime} required />
      </FormField>
    </>
  );
}
