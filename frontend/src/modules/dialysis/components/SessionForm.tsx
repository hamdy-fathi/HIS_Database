"use client"; // shows the readings only for a completed session, and the validation errors

import { useActionState, useState } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormActions } from "@/components/ui/FormActions";
import { FormColumns } from "@/components/ui/FormColumns";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { addMinutesToTime, getHospitalTime } from "@/lib/dates";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { recordSessionAction } from "@/modules/dialysis/actions";
import { ReadingFields } from "@/modules/dialysis/components/ReadingFields";
import { SESSION_STATUS_LABELS } from "@/modules/dialysis/labels";
import type { DialysisMachine, DialysisSession, SessionStatus } from "@/modules/dialysis/types";

type SessionFormProps = {
  session: DialysisSession;
  machines: DialysisMachine[] | null; // null: no choice, the API uses one machine for every session
  statuses: SessionStatus[]; // what can be recorded; with one, the form records only that (the API: completed)
  canBeCompleted: boolean; // false for a session on a later day
  cancelHref: string;
  lastSession: React.ReactNode; // the readings to compare the new ones with
};

const fieldLabels = {
  status: "What happened",
  machineId: "Machine",
  startTime: "Started",
  endTime: "Ended",
  preWeightKg: "Weight before",
  preBpSystolic: "Upper blood pressure before",
  preBpDiastolic: "Lower blood pressure before",
  postWeightKg: "Weight after",
  postBpSystolic: "Upper blood pressure after",
  postBpDiastolic: "Lower blood pressure after",
  fluidRemovedMl: "Fluid removed",
};

// Records one dialysis session. A session still waiting opens on "Completed", with the planned
// times filled in, because that is what is usually recorded.
export function SessionForm({ session, machines, statuses, canBeCompleted, cancelHref, lastSession }: SessionFormProps) {
  const [{ errors }, formAction, isPending] = useActionState(recordSessionAction.bind(null, session.id, session.sessionDate), {
    errors: {},
  });
  const [status, setStatus] = useState(session.status === "scheduled" && canBeCompleted ? "completed" : session.status);

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex animate-rise flex-col gap-7">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to save this session" />

      <FormColumns>
        <div className="flex flex-col gap-5">
          {statuses.length > 1 ? (
            <FormField name="status" label={fieldLabels.status} error={errors.status}>
              <Select name="status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
                {statuses.map((option) => (
                  <option key={option} value={option}>
                    {option === "scheduled" ? "Not yet: keep it scheduled" : SESSION_STATUS_LABELS[option]}
                  </option>
                ))}
              </Select>
            </FormField>
          ) : (
            <>
              <input type="hidden" name="status" value={statuses[0]} />
              {/* A refusal about the whole session (it ends in the future…) has no field of its own. */}
              {errors.status && (
                <ErrorMessage id="status" boxed>
                  {errors.status}
                </ErrorMessage>
              )}
            </>
          )}

          {status === "completed" && (
            <div className="grid animate-fade gap-x-6 gap-y-5 sm:grid-cols-2">
              {machines && (
                <FormField name="machineId" label={fieldLabels.machineId} error={errors.machineId} className="sm:col-span-2">
                  <Select name="machineId" defaultValue={session.machine?.id ?? ""} required>
                    <option value="">Choose a machine</option>
                    {machines.map((machine) => (
                      <option key={machine.id} value={machine.id}>
                        Station {machine.stationNumber}, {machine.model}
                      </option>
                    ))}
                  </Select>
                </FormField>
              )}
              <FormField name="startTime" label={fieldLabels.startTime} error={errors.startTime}>
                <Input
                  name="startTime"
                  type="time"
                  defaultValue={session.startedAt ? getHospitalTime(session.startedAt) : session.plannedTime}
                  required
                />
              </FormField>
              <FormField name="endTime" label={fieldLabels.endTime} error={errors.endTime}>
                <Input
                  name="endTime"
                  type="time"
                  defaultValue={
                    session.endedAt ? getHospitalTime(session.endedAt) : addMinutesToTime(session.plannedTime, session.plannedMinutes)
                  }
                  required
                />
              </FormField>
              <FormField
                name="fluidRemovedMl"
                label={`${fieldLabels.fluidRemovedMl}, ml`}
                hint="For example 2400"
                error={errors.fluidRemovedMl}
                className="sm:col-span-2"
              >
                <Input name="fluidRemovedMl" inputMode="numeric" defaultValue={session.fluidRemovedMl ?? ""} autoComplete="off" required />
              </FormField>
            </div>
          )}

          <FormField name="notes" label="Notes" optional hint="Anything the next nurse or doctor should know." className="flex-1">
            <Textarea name="notes" defaultValue={session.notes ?? ""} maxLength={2000} rows={3} className="flex-1" />
          </FormField>
        </div>
        <div className="flex flex-col gap-8">
          {status === "completed" && (
            <div className="grid animate-fade gap-4 sm:grid-cols-2">
              <ReadingFields moment="pre" readings={session} errors={errors} />
              <ReadingFields moment="post" readings={session} errors={errors} />
            </div>
          )}
          {lastSession}
          <FormActions submitLabel="Save session" pendingLabel="Saving…" isPending={isPending} cancelHref={cancelHref} />
        </div>
      </FormColumns>
    </form>
  );
}
