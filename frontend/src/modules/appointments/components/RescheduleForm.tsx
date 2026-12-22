"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { rescheduleAppointmentAction } from "@/modules/appointments/actions";
import { VisitTimeFields } from "@/modules/appointments/components/VisitTimeFields";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import type { VisitTimeValues } from "@/modules/appointments/validation";

type RescheduleFormProps = {
  appointmentId: number;
  doctorId: number;
  currentTime: VisitTimeValues;
  today: string;
};

const fieldLabels = { date: "Date", time: "Time", minutes: "Length" };

export function RescheduleForm({ appointmentId, doctorId, currentTime, today }: RescheduleFormProps) {
  const [state, formAction, isPending] = useActionState(rescheduleAppointmentAction.bind(null, appointmentId), {
    errors: {},
    values: currentTime,
  });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-6">
      <FormErrorSummary errors={state.errors} labels={fieldLabels} purpose="to move this visit" />
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <VisitTimeFields
          doctorId={doctorId}
          values={state.values}
          errors={state.errors}
          today={today}
          movingAppointmentId={appointmentId}
        />
      </div>
      <FormActions
        submitLabel="Move visit"
        pendingLabel="Moving…"
        isPending={isPending}
        cancelHref={getAppointmentUrl(appointmentId)}
        cancelLabel="Keep the old time"
      />
    </form>
  );
}
