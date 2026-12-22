"use client"; // switches which sample record the chart shows

import { useState } from "react";
import { cn } from "@/lib/cn";
import { getRecordCompleteness } from "@/modules/patients/record";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { RecordKidney } from "@/modules/patients/components/RecordKidney";
import type { Patient } from "@/modules/patients/types";

type RecordChartProps = {
  patients: Patient[]; // sample records only: the landing page is public
};

// The landing page's wall chart: a record drawn as a kidney with its eight parts named.
// Pick a sample patient to see their record; a gap is a detail still missing.
export function RecordChart({ patients }: RecordChartProps) {
  const [chosenId, setChosenId] = useState(patients[0].id);
  const chosen = patients.find((patient) => patient.id === chosenId) ?? patients[0];
  const record = getRecordCompleteness(chosen);

  return (
    <div className="grid items-end gap-8 lg:grid-cols-[5fr_6fr]">
      <div className="flex flex-col gap-2 self-center">
        <div role="group" aria-label="Show the record of" className="flex max-w-md flex-col gap-2">
          {patients.map((patient) => {
            const isChosen = patient.id === chosenId;
            const count = getRecordCompleteness(patient).count;
            return (
              <button
                key={patient.id}
                type="button"
                aria-pressed={isChosen}
                onClick={() => setChosenId(patient.id)}
                className={cn(
                  "flex min-h-17 cursor-pointer items-end gap-3.5 rounded-[4px] border-2 px-3 pt-2 text-left transition-colors",
                  isChosen ? "keyline border-navy bg-sun text-navy" : "border-ink bg-page text-ink hover:bg-highlight",
                )}
              >
                <PatientPhoto photoUrl={null} patientName={patient.fullName} />
                <span className="self-center pb-2 leading-tight">
                  <span className="block font-semibold">{patient.fullName}</span>
                  <span className="text-base">{count} of 8 recorded</span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-base text-ink">Sample patients.</p>
      </div>

      <figure className="max-w-160 border-[14px] border-navy bg-paper p-7 text-ink">
        <RecordKidney key={chosen.id} recorded={record.recorded} labels animated title={`Record of ${chosen.fullName}: ${record.count} of 8 details`} className="w-full" />
        <figcaption aria-live="polite" className="mt-3 min-h-[3.4em] border-t-[3px] border-ink pt-3 text-lg">
          <span className="block font-display text-[22px] font-bold">{chosen.fullName}</span>
          {record.missing.length > 0 ? `Still needs ${record.missing.join(" and ")}.` : "All eight details are recorded."}
        </figcaption>
      </figure>
    </div>
  );
}
