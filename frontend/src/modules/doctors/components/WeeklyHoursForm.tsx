"use client"; // needs useActionState to show the problems

import Link from "next/link";
import { useActionState } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { saveHoursAction } from "@/modules/doctors/actions";
import { DAY_LABELS } from "@/modules/doctors/labels";
import { DAYS_OF_WEEK, type DoctorOwner, type WeeklyHours } from "@/modules/doctors/types";
import { SLOT_MARKS } from "@/modules/doctors/validation";

type WeeklyHoursFormProps = {
  owner: DoctorOwner;
  hours: WeeklyHours | null; // null: a new window
  cancelHref: string; // closes the change without saving
};

// One window of clinic hours: a day, then a start and an end on the half hour, the only times the
// API takes. The end list starts at 00:30 because a window can't end where the day starts.
export function WeeklyHoursForm({ owner, hours, cancelHref }: WeeklyHoursFormProps) {
  const [state, formAction, isPending] = useActionState(saveHoursAction.bind(null, owner, hours?.id ?? null), { errors: {}, formError: null });
  const { errors } = state;

  return (
    <form
      action={formAction}
      onSubmit={submitWithoutReset(formAction)}
      noValidate
      aria-label={hours ? "Change these hours" : "Add hours"}
      className="flex flex-col gap-4 rounded-[4px] bg-zebra p-4 lg:flex-1"
    >
      <p className="font-display text-xl font-bold">{hours ? `Change ${DAY_LABELS[hours.dayOfWeek]}, ${hours.startTime} to ${hours.endTime}` : "Add hours"}</p>
      <div className="grid gap-x-4 gap-y-4 sm:grid-cols-3">
        <FormField name="dayOfWeek" label="Day" error={errors.dayOfWeek}>
          <Select name="dayOfWeek" defaultValue={hours?.dayOfWeek ?? "monday"}>
            {DAYS_OF_WEEK.map((day) => (
              <option key={day} value={day}>
                {DAY_LABELS[day]}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField name="startTime" label="From" error={errors.startTime}>
          <Select name="startTime" defaultValue={hours?.startTime ?? "09:00"}>
            {SLOT_MARKS.map((time) => (
              <option key={time}>{time}</option>
            ))}
          </Select>
        </FormField>
        <FormField name="endTime" label="Until" error={errors.endTime}>
          <Select name="endTime" defaultValue={hours?.endTime ?? "13:00"}>
            {SLOT_MARKS.slice(1).map((time) => (
              <option key={time}>{time}</option>
            ))}
          </Select>
        </FormField>
      </div>
      {state.formError && <ErrorMessage boxed>{state.formError}</ErrorMessage>}
      {/* mt-auto: on wide screens the card is as tall as the calendar card beside it, buttons on the same line. */}
      <div className="mt-auto flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : hours ? "Save hours" : "Add hours"}
        </Button>
        {hours && (
          <Link href={cancelHref} scroll={false} className={getButtonClasses({ variant: "quiet" })}>
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
