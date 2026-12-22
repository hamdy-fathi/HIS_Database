"use client"; // needs useActionState to show validation errors

import { useActionState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { Notice } from "@/components/ui/Notice";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { formatDoctorName } from "@/modules/doctors/types";
import { createOwnOperationAction } from "@/modules/operations/actions";
import { OPERATION_TIME_LABELS, OperationTimeFields } from "@/modules/operations/components/OperationTimeFields";

// What the doctor decided: an operation decision, which always names the operation.
export type OperationOrder = {
  decisionId: number;
  doctorName: string;
  operationName: string;
};

type OwnOperationFormProps = {
  order: OperationOrder;
  today: string;
  lastDay: string; // the API takes a time at most a year ahead
};

// The patient chooses when the operation their doctor decided on takes place. Booking it is how
// they accept it.
export function OwnOperationForm({ order, today, lastDay }: OwnOperationFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(createOwnOperationAction.bind(null, order.decisionId), { errors: {} });
  const doctor = formatDoctorName({ fullName: order.doctorName });

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={OPERATION_TIME_LABELS} purpose="to book your operation" />

      <FormColumns>
        <div className="flex flex-col gap-4">
          <h2 className="font-display text-2xl font-bold">What your doctor decided</h2>
          <p>
            {doctor} decided on an operation: <span className="font-semibold">{order.operationName}</span>.
          </p>
          <Notice icon="scalpel">
            Choose the day and time that suit you. {doctor} joins the operation&apos;s team, and it appears in your
            history.
          </Notice>
        </div>
        <div className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2">
          <OperationTimeFields today={today} lastDay={lastDay} errors={errors} />
          <FormActions submitLabel="Book my operation" pendingLabel="Booking…" isPending={isPending} cancelHref="/my-record" className="pt-2 sm:col-span-2" />
        </div>
      </FormColumns>
    </form>
  );
}
