import Form from "next/form";
import Link from "next/link";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/Input";
import { addDays, formatDate, getWeekdayName } from "@/lib/dates";
import { getDialysisDayUrl } from "@/modules/dialysis/urls";

type DayControlsProps = {
  date: string; // the day shown
  today: string;
  lastDay: string; // the API lists sessions at most a year ahead
};

// Which day's sessions: a day back or forward, back to today, or any date.
export function DayControls({ date, today, lastDay }: DayControlsProps) {
  const stepClasses = `${getButtonClasses({ variant: "quiet" })} h-13 w-13 px-0!`;
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={getDialysisDayUrl(addDays(date, -1))} aria-label="Previous day" className={stepClasses}>
          <Icon name="chevronLeft" />
        </Link>
        {date < lastDay && (
          <Link href={getDialysisDayUrl(addDays(date, 1))} aria-label="Next day" className={stepClasses}>
            <Icon name="chevronRight" />
          </Link>
        )}
        <h2 className="font-display text-2xl leading-tight font-bold">
          {date === today ? "Today" : getWeekdayName(date)}, {formatDate(date)}
        </h2>
        {date !== today && (
          <Link href="/dialysis" className={getButtonClasses({ variant: "quiet", size: "small" })}>
            Today
          </Link>
        )}
      </div>
      <Form key={date} action="/dialysis" className="flex flex-[0_1_22rem] items-end gap-3 max-sm:flex-1">
        <FormField name="date" label="Day" className="min-w-0 flex-1">
          <Input name="date" type="date" defaultValue={date} max={lastDay} required />
        </FormField>
        <Button type="submit" variant="quiet" className="h-13">
          Show
        </Button>
      </Form>
    </div>
  );
}
