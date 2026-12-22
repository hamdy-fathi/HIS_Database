"use client"; // needs useActionState to show the problem

import { useActionState } from "react";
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
};

// Pastes the calendar ID. The API asks Google first, so a calendar that isn't shared is refused here.
export function CalendarForm({ owner, calendarId }: CalendarFormProps) {
  const [{ error }, formAction, isPending] = useActionState(saveCalendarAction.bind(null, owner), { error: null });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-4">
      <FormField
        name="calendarId"
        label={calendarId ? "Change to another calendar" : "Calendar ID"}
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
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Checking with Google…" : calendarId ? "Save calendar" : "Link calendar"}
      </Button>
    </form>
  );
}
