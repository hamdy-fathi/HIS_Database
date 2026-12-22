"use client"; // needs useActionState to show validation errors

import { useActionState, useState } from "react";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { Notice } from "@/components/ui/Notice";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { DecisionPicker } from "@/modules/appointments/components/DecisionPicker";
import { createScheduleFromDecisionAction } from "@/modules/dialysis/actions";
import { SCHEDULE_DAYS_LABELS, ScheduleDaysFields } from "@/modules/dialysis/components/ScheduleDaysFields";
import type { DayOfWeek } from "@/modules/dialysis/types";
import { PatientPicker } from "@/modules/patients/components/PatientPicker";
import type { PatientSummary } from "@/modules/patients/types";

type DecisionScheduleFormProps = {
  patient: PatientSummary | null;
  decisionId: number | null; // from ?decision=, when the link knows it
  today: string;
  lastDay: string; // the API takes a first day at most a year ahead
  defaultDays: DayOfWeek[];
  cancelHref: string;
};

const fieldLabels = { patientId: "Patient", decisionId: "Doctor's decision", ...SCHEDULE_DAYS_LABELS };

// The API's schedule: the days and time for a doctor's dialysis decision. The decision already says
// how long each session takes, until when, and which doctor supervises them.
export function DecisionScheduleForm({ patient, decisionId, today, lastDay, defaultDays, cancelHref }: DecisionScheduleFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(createScheduleFromDecisionAction, { errors: {} });
  const [patientId, setPatientId] = useState(patient?.id ?? null);

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-8">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to create this schedule" />

      <FormColumns>
        <div className="flex flex-col gap-6">
          <PatientPicker chosen={patient} error={errors.patientId} onChoose={setPatientId} />
          {patient && errors.patientId && <p className="font-semibold text-danger">{errors.patientId}</p>}
          <DecisionPicker patientId={patientId} type="dialysis" defaultValue={decisionId} error={errors.decisionId} />
          <Notice icon="drop">
            How long each session takes, the last day and the supervising doctor come from the decision.
          </Notice>
        </div>
        <div className="grid content-start gap-x-6 gap-y-5 sm:grid-cols-2">
          <ScheduleDaysFields
            defaultDays={defaultDays}
            today={today}
            lastDay={lastDay}
            daysHint="As many days as the doctor ordered sessions a week."
            errors={errors}
          />
          <FormActions submitLabel="Create schedule" pendingLabel="Creating…" isPending={isPending} cancelHref={cancelHref} className="pt-2 sm:col-span-2" />
        </div>
      </FormColumns>
    </form>
  );
}
