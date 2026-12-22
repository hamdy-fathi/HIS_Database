"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { Notice } from "@/components/ui/Notice";
import { formatDate, formatDuration } from "@/lib/dates";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { createOwnScheduleAction } from "@/modules/dialysis/actions";
import { SCHEDULE_DAYS_LABELS, ScheduleDaysFields } from "@/modules/dialysis/components/ScheduleDaysFields";
import type { DayOfWeek } from "@/modules/dialysis/types";
import { formatDoctorName } from "@/modules/doctors/types";

// What the doctor ordered: a dialysis decision, which always has all of these.
export type DialysisOrder = {
  decisionId: number;
  doctorName: string;
  sessionsPerWeek: number;
  durationMinutes: number;
  endDate: string; // the last day of dialysis
};

type OwnScheduleFormProps = {
  order: DialysisOrder;
  today: string;
  lastDay: string; // the latest first day: the order's last day, at most a year ahead
  defaultDays: DayOfWeek[];
};

const fieldLabels = { decisionId: "Your doctor's order", ...SCHEDULE_DAYS_LABELS };

// The patient chooses the days and time of the dialysis their doctor ordered. Every session until
// the order's last day is booked at once.
export function OwnScheduleForm({ order, today, lastDay, defaultDays }: OwnScheduleFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(createOwnScheduleAction.bind(null, order.decisionId), { errors: {} });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to book your sessions" />

      <FormColumns>
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-bold">What your doctor ordered</h2>
          <p>
            {formatDoctorName({ fullName: order.doctorName })} ordered dialysis:{" "}
            <span className="font-semibold">{order.sessionsPerWeek} sessions a week</span>, {formatDuration(order.durationMinutes)}{" "}
            each, until {formatDate(order.endDate)}.
          </p>
          {errors.decisionId && <p className="font-semibold text-danger">{errors.decisionId}</p>}
          <Notice icon="drop">
            Choose {order.sessionsPerWeek} days of the week and a start time. Every session until the last day is booked
            for you, at the same time on each of those days.
          </Notice>
        </div>
        <div className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2">
          <ScheduleDaysFields
            defaultDays={defaultDays}
            today={today}
            lastDay={lastDay}
            daysHint={`Exactly ${order.sessionsPerWeek}, as your doctor ordered.`}
            errors={errors}
          />
          <FormActions submitLabel="Book my sessions" pendingLabel="Booking…" isPending={isPending} cancelHref="/my-record" className="pt-2 sm:col-span-2" />
        </div>
      </FormColumns>
    </form>
  );
}
