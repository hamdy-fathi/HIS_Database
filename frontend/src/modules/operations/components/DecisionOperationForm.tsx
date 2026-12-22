"use client"; // needs useActionState to show validation errors

import { useActionState, useState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { DecisionPicker } from "@/modules/appointments/components/DecisionPicker";
import { createOperationFromDecisionAction } from "@/modules/operations/actions";
import { PatientPicker } from "@/modules/patients/components/PatientPicker";
import type { PatientSummary } from "@/modules/patients/types";

type DecisionOperationFormProps = {
  patient: PatientSummary | null;
  decisionId: number | null; // from ?decision=, when the link knows it
  today: string;
  lastDay: string; // the API takes a time at most a year ahead
  cancelHref: string;
};

const fieldLabels = {
  patientId: "Patient",
  decisionId: "Doctor's decision",
  date: "Date",
  time: "Start time",
};

// The API's operation: the time for a doctor's operation decision. The decision already names the
// operation, and its doctor joins the team himself.
export function DecisionOperationForm({ patient, decisionId, today, lastDay, cancelHref }: DecisionOperationFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(createOperationFromDecisionAction, { errors: {} });
  const [patientId, setPatientId] = useState(patient?.id ?? null);

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to book this operation" />

      <FormColumns>
        <div className="flex flex-col gap-6">
          <PatientPicker chosen={patient} error={errors.patientId} onChoose={setPatientId} />
          {patient && errors.patientId && <p className="font-semibold text-danger">{errors.patientId}</p>}
          <DecisionPicker patientId={patientId} type="operation" defaultValue={decisionId} error={errors.decisionId} />
          <Notice icon="scalpel">
            The operation&apos;s name comes from the decision, and the doctor who decided it joins the team.
          </Notice>
        </div>
        <div className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2">
          <FormField name="date" label={fieldLabels.date} error={errors.date}>
            <Input name="date" type="date" min={today} max={lastDay} required />
          </FormField>
          <FormField name="time" label={fieldLabels.time} error={errors.time}>
            <Input name="time" type="time" defaultValue="09:00" required />
          </FormField>
          <FormActions submitLabel="Book operation" pendingLabel="Booking…" isPending={isPending} cancelHref={cancelHref} className="pt-2 sm:col-span-2" />
        </div>
      </FormColumns>
    </form>
  );
}
