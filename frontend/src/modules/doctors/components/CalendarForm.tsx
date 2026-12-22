"use client"; // needs useActionState to show the problem

import { useActionState, useId } from "react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { saveCalendarAction } from "@/modules/doctors/actions";
import type { DoctorOwner } from "@/modules/doctors/types";
import { CALENDAR_ID_MAX_LENGTH } from "@/modules/doctors/validation";

type CalendarFormProps = {
  owner: DoctorOwner;
  calendarId: string | null; // the one linked now
  unlinkButton: React.ReactNode; // beside "Save calendar" when one is linked
  children: React.ReactNode; // what to do in Google Calendar first
};

// Pastes the calendar ID. The API asks Google first, so a calendar that isn't shared is refused here.
// The buttons sit below the <form>, not inside it: the unlink button's dialog has a form of its own,
// and forms can't be nested. "Save calendar" still submits this one through its form attribute.
export function CalendarForm({ owner, calendarId, unlinkButton, children }: CalendarFormProps) {
  const [{ error }, formAction, isPending] = useActionState(saveCalendarAction.bind(null, owner), { error: null });
  const formId = useId();

  return (
    <div className="flex flex-col gap-4 rounded-[4px] bg-zebra p-4 lg:flex-1">
      <p className="font-display text-xl font-bold">{calendarId ? "Change calendar" : "Link a calendar"}</p>
      <p className="text-base">{children}</p>
      <form id={formId} action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate>
        <FormField
          name="calendarId"
          label="Calendar ID"
          hint="In Google Calendar: the calendar's Settings, then Integrate calendar, then Calendar ID."
          error={error ?? undefined}
        >
          <Input
            name="calendarId"
            defaultValue={calendarId ?? ""}
            required
            maxLength={CALENDAR_ID_MAX_LENGTH}
            autoComplete="off"
            spellCheck={false}
            placeholder="name@gmail.com"
          />
        </FormField>
      </form>
      <div className="mt-auto flex flex-wrap gap-3">
        <Button type="submit" form={formId} disabled={isPending}>
          {isPending ? "Checking with Google…" : calendarId ? "Save calendar" : "Link calendar"}
        </Button>
        {unlinkButton}
      </div>
    </div>
  );
}
