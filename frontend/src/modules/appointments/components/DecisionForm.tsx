"use client"; // the fields follow the kind of decision

import { useActionState, useState } from "react";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { Button } from "@/components/ui/Button";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { addDecisionAction } from "@/modules/appointments/actions";
import { DECISION_TYPE_LABELS } from "@/modules/appointments/labels";
import type { DecisionType } from "@/modules/appointments/types";

type DecisionFormProps = {
  appointmentId: number;
  tomorrow: string; // the earliest last day of dialysis
  lastDay: string; // the latest: the API takes at most a year ahead
};

const fieldLabels = {
  decisionType: "Treatment",
  sessionsPerWeek: "Sessions a week",
  durationMinutes: "Minutes a session",
  endDate: "Last day",
  operationName: "Operation",
  notes: "Notes",
};

const SESSIONS_PER_WEEK = [1, 2, 3, 4, 5, 6, 7];

// Dialysis (how often, how long, until when) or an operation (which one), with notes.
export function DecisionForm({ appointmentId, tomorrow, lastDay }: DecisionFormProps) {
  const [{ errors, values }, formAction, isPending] = useActionState(addDecisionAction.bind(null, appointmentId), {
    errors: {},
    values: { decisionType: "dialysis", sessionsPerWeek: "3", durationMinutes: "240", endDate: "", operationName: "", notes: "" },
  });
  const [type, setType] = useState<DecisionType>(values.decisionType === "operation" ? "operation" : "dialysis");

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col items-start gap-5">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to save this decision" />
      <div className="grid w-full gap-x-6 gap-y-5 lg:grid-cols-2">
        {/* The radio buttons' change bubbles up to here: ChoiceGroup itself keeps no state. */}
        <div onChange={(event) => setType((event.target as HTMLInputElement).value as DecisionType)}>
          <ChoiceGroup
            name="decisionType"
            label="Treatment"
            options={(["dialysis", "operation"] as const).map((value) => ({ value, label: DECISION_TYPE_LABELS[value] }))}
            defaultValue={type}
            error={errors.decisionType}
          />
        </div>
        {type === "dialysis" ? (
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
            <FormField name="sessionsPerWeek" label="Sessions a week" error={errors.sessionsPerWeek}>
              <Select name="sessionsPerWeek" defaultValue={values.sessionsPerWeek}>
                {SESSIONS_PER_WEEK.map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField name="durationMinutes" label="Minutes a session" error={errors.durationMinutes}>
              <Input name="durationMinutes" type="number" min={1} max={1440} step={1} defaultValue={values.durationMinutes} />
            </FormField>
            <FormField name="endDate" label="Last day" error={errors.endDate} className="max-sm:col-span-2">
              <Input name="endDate" type="date" min={tomorrow} max={lastDay} defaultValue={values.endDate} />
            </FormField>
          </div>
        ) : (
          <FormField name="operationName" label="Operation" hint="For example: AV fistula creation" error={errors.operationName}>
            <Input name="operationName" defaultValue={values.operationName} maxLength={150} autoComplete="off" />
          </FormField>
        )}
      </div>
      <FormField name="notes" label="Notes" optional error={errors.notes} className="w-full">
        <Textarea name="notes" defaultValue={values.notes} maxLength={2000} rows={3} />
      </FormField>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save decision"}
      </Button>
    </form>
  );
}
