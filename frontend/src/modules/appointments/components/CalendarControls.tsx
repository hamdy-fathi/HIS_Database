import Form from "next/form";
import Link from "next/link";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Icon } from "@/components/ui/Icon";
import { Select } from "@/components/ui/Select";
import { addDays, formatDate, formatWeekdayDate, getWeekStart } from "@/lib/dates";
import { getCalendarUrl } from "@/modules/appointments/calendar-url";
import { formatDoctorName, type DoctorSummary } from "@/modules/doctors/types";

type CalendarControlsProps = {
  doctors: DoctorSummary[] | null; // null: a doctor's own calendar, which has no doctor choice
  doctorId: number;
  weekStart: string;
  today: string;
};

// Whose week, and which one.
export function CalendarControls({ doctors, doctorId, weekStart, today }: CalendarControlsProps) {
  const stepClasses = `${getButtonClasses({ variant: "quiet" })} h-13 w-13 px-0!`;
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href={getCalendarUrl(doctorId, addDays(weekStart, -7))} aria-label="Previous week" className={stepClasses}>
          <Icon name="chevronLeft" />
        </Link>
        <Link href={getCalendarUrl(doctorId, addDays(weekStart, 7))} aria-label="Next week" className={stepClasses}>
          <Icon name="chevronRight" />
        </Link>
        <h2 className="font-display text-2xl leading-tight font-bold">
          {formatWeekdayDate(weekStart)} to {formatWeekdayDate(addDays(weekStart, 6))}{" "}
          {formatDate(addDays(weekStart, 6)).slice(-4)}
        </h2>
        {weekStart !== getWeekStart(today) && (
          <Link href={getCalendarUrl(doctorId)} className={getButtonClasses({ variant: "quiet", size: "small" })}>
            This week
          </Link>
        )}
      </div>
      {doctors && (
        <Form key={doctorId} action="/calendar" className="flex flex-[0_1_28rem] items-end gap-3 max-sm:flex-1">
          <input type="hidden" name="week" value={weekStart} />
          <FormField name="doctor" label="Doctor" className="min-w-0 flex-1">
            <Select name="doctor" defaultValue={doctorId}>
              {doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {formatDoctorName(doctor)}
                </option>
              ))}
            </Select>
          </FormField>
          <Button type="submit" variant="quiet" className="h-13">
            Show
          </Button>
        </Form>
      )}
    </div>
  );
}
