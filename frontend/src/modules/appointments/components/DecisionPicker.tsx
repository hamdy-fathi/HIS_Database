"use client"; // loads the chosen patient's decisions while the form is open

import { useEffect, useState } from "react";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { formatDate, formatDuration, getHospitalDate } from "@/lib/dates";
import { radioClasses, tileClasses } from "@/modules/appointments/components/choice-tile";
import type { Decision, DecisionType } from "@/modules/appointments/types";
import { formatDoctorName } from "@/modules/doctors/types";
import { getOpenDecisionsAction } from "@/modules/patients/actions";

type DecisionPickerProps = {
  patientId: number | null; // null until the patient is chosen
  type: DecisionType;
  defaultValue: number | null; // from ?decision=, when the link knows it
  error?: string;
};

const emptyClasses = "rounded-[4px] bg-zebra px-4 py-3.5 text-muted";

function describeDecision(decision: Decision): string {
  if (decision.type === "operation") return decision.operationName ?? "Operation";
  const parts = [
    `${decision.sessionsPerWeek} sessions a week`,
    decision.durationMinutes !== null && `${formatDuration(decision.durationMinutes)} each`,
    decision.endDate !== null && `until ${formatDate(decision.endDate)}`,
  ];
  return parts.filter((part) => typeof part === "string").join(", ");
}

// The doctor's decision a schedule or an operation is made from, sent as "decisionId". Once the
// patient is chosen it offers their decisions of this kind that can still be planned; if they
// can't be loaded, the number is typed in as before.
export function DecisionPicker({ patientId, type, defaultValue, error }: DecisionPickerProps) {
  const [loaded, setLoaded] = useState<{ patientId: number; decisions: Decision[] | "failed" } | null>(null);
  const [chosenId, setChosenId] = useState(defaultValue);

  useEffect(() => {
    if (patientId === null) return;
    let isCurrent = true;
    getOpenDecisionsAction(patientId, type).then(
      (decisions) => isCurrent && setLoaded({ patientId, decisions }),
      () => isCurrent && setLoaded({ patientId, decisions: "failed" }),
    );
    return () => {
      isCurrent = false;
    };
  }, [patientId, type]);

  // An answer for another patient is never shown.
  const decisions = patientId !== null && loaded?.patientId === patientId ? loaded.decisions : null;
  const kind = type === "dialysis" ? "dialysis" : "operation";

  if (decisions === "failed") {
    return (
      <FormField name="decisionId" label="Decision number" hint="The patient finds it in their record." error={error}>
        <Input name="decisionId" inputMode="numeric" defaultValue={defaultValue ?? ""} autoComplete="off" required />
      </FormField>
    );
  }

  // With one decision there is nothing to choose: it is picked.
  const pickedId = decisions?.length === 1 ? decisions[0].id : chosenId;
  return (
    <fieldset id="decisionId" tabIndex={-1} aria-describedby={error && "decisionId-error"} className="min-w-0 focus:outline-none">
      <legend className="mb-1.5 font-semibold">Doctor&apos;s decision</legend>
      {patientId === null ? (
        <p className={emptyClasses}>Choose the patient first. Their doctor&apos;s {kind} decisions appear here.</p>
      ) : decisions === null ? (
        <p role="status" className={emptyClasses}>
          Looking up the patient&apos;s decisions…
        </p>
      ) : decisions.length === 0 ? (
        <p className={emptyClasses}>
          This patient has no {kind} decision left to plan. A doctor decides one at the end of a visit.
        </p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {decisions.map((decision) => (
            <div key={decision.id} className={cn(tileClasses, "px-4 py-3 hover:bg-zebra")}>
              <p id={`decision-${decision.id}`} className="leading-snug">
                <span className="block font-semibold">{describeDecision(decision)}</span>
                <span className="block text-base">
                  Number {decision.id}, by {formatDoctorName({ fullName: decision.doctorName })} on{" "}
                  {formatDate(getHospitalDate(decision.decidedAt))}
                </span>
                {decision.notes && <span className="block text-base wrap-anywhere">Notes: {decision.notes}</span>}
              </p>
              <input
                type="radio"
                name="decisionId"
                value={decision.id}
                checked={decision.id === pickedId}
                onChange={() => setChosenId(decision.id)}
                aria-labelledby={`decision-${decision.id}`}
                className={radioClasses}
              />
            </div>
          ))}
        </div>
      )}
      {error && (
        <div className="mt-2">
          <ErrorMessage id="decisionId-error">{error}</ErrorMessage>
        </div>
      )}
    </fieldset>
  );
}
