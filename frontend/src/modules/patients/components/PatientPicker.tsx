"use client"; // searches while you type, and remembers who was chosen

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { searchPatientsAction } from "@/modules/patients/actions";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";
import type { PatientSearchResult, PatientSummary } from "@/modules/patients/types";

type PatientPickerProps = {
  chosen: PatientSummary | null; // already known, e.g. opened from the patient's profile
  isFixed?: boolean; // a follow-up or an edit: the patient can't be changed
  error?: string;
  onChoose?: (patientId: number | null) => void; // e.g. to load what the form offers for this patient
};

// Finds the patient a form is about, by name or ID, and sends their ID as "patientId".
export function PatientPicker({ chosen: initiallyChosen, isFixed = false, error, onChoose }: PatientPickerProps) {
  const [chosen, setChosenPatient] = useState<PatientSummary | PatientSearchResult | null>(initiallyChosen);

  function setChosen(patient: PatientSummary | PatientSearchResult | null) {
    setChosenPatient(patient);
    onChoose?.(patient?.id ?? null);
  }
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ patients: PatientSearchResult[]; total: number } | null>(null);

  // Waits for a short pause in the typing, and drops an answer that a newer search has overtaken.
  useEffect(() => {
    if (chosen) return;
    let isCurrent = true;
    const timer = setTimeout(
      async () => {
        const found = await searchPatientsAction(query);
        if (isCurrent) setResults(found);
      },
      query ? 250 : 0,
    );
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [query, chosen]);

  if (chosen) {
    return (
      <div className="flex flex-col gap-1.5">
        <p className="font-semibold">Patient</p>
        <input type="hidden" name="patientId" value={chosen.id} />
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border-2 border-field-line p-3">
          <PatientIdentity patient={chosen} />
          {!isFixed && (
            <Button variant="quiet" size="small" onClick={() => setChosen(null)}>
              Change patient
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <FormField name="patientId" label="Patient" hint="Type a name or a patient ID, then choose the person." error={error}>
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()} // Enter would send the unfinished form
          autoComplete="off"
        />
      </FormField>
      <p role="status" className="sr-only">
        {results ? `${results.total} patients found` : "Searching"}
      </p>
      {results?.total === 0 ? (
        <p className="rounded-[4px] bg-zebra px-4 py-3">Nobody found. Check the spelling, or register the patient first.</p>
      ) : (
        <ul className="grid min-h-58 content-start gap-1.5 sm:min-h-0 sm:grid-cols-2">
          {results?.patients.map((patient) => (
            <li key={patient.id}>
              <button
                type="button"
                onClick={() => setChosen(patient)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-[4px] bg-zebra px-3 py-1.5 text-left transition-colors hover:bg-highlight"
              >
                <PersonPhoto photoUrl={patient.photoUrl} name={patient.fullName} />
                <span className="min-w-0 leading-tight">
                  <span className="block font-semibold">{patient.fullName}</span>
                  <span className="text-base text-muted">ID {patient.id}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {results && results.total > results.patients.length && (
        <p className="text-base text-muted">
          Showing {results.patients.length} of {results.total}. Keep typing to find someone else.
        </p>
      )}
    </div>
  );
}
