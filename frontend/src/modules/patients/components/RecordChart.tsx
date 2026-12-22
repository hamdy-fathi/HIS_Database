"use client"; // switches which sample record the chart shows

import { useState } from "react";
import { cn } from "@/lib/cn";
import { getRecordCompleteness } from "@/modules/patients/record";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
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
    // Two cells of LandingRecord's grid: the samples under its words, the kidney beside both.
    <>
      <div className="flex flex-col gap-2 self-start lg:max-w-[36rem]">
        <p className="font-semibold text-ink">Try three sample patients</p>
        <div role="group" aria-label="Show the record of" className="grid grid-cols-3 gap-2 lg:grid-cols-1">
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
                  "flex cursor-pointer items-end gap-3.5 rounded-[4px] border-2 px-3 pt-1.5 text-left transition-colors max-lg:flex-col max-lg:items-center max-lg:gap-1.5 max-lg:px-1.5 max-lg:text-center",
                  isChosen ? "keyline border-navy bg-sun text-navy" : "border-ink bg-page text-ink hover:bg-highlight",
                )}
              >
                <PersonPhoto photoUrl={null} name={patient.fullName} />
                <span className="self-center pb-1.5 leading-tight">
                  <span className="block font-semibold max-sm:text-base">{patient.fullName}</span>
                  <span className="text-base">{count} of 8</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <figure className="border-[10px] border-navy bg-paper p-4 text-ink sm:p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
        <RecordKidney
          key={chosen.id}
          recorded={record.recorded}
          labels
          animated
          title={`Record of ${chosen.fullName}: ${record.count} of 8 details`}
          className="mx-auto w-full max-w-[min(27rem,58svh)]"
        />
        <figcaption aria-live="polite" className="mt-2 min-h-[3.4em] border-t-[3px] border-ink pt-2">
          <span className="block font-display text-[22px] leading-tight font-bold">{chosen.fullName}</span>
          {record.missing.length > 0 ? `Still needs ${record.missing.join(" and ")}.` : "All eight details are recorded."}
        </figcaption>
      </figure>
    </>
  );
}
