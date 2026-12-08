import { Suspense } from "react";
import { cn } from "@/lib/cn";
import { formatDate } from "@/modules/patients/format";
import { PatientAge } from "@/modules/patients/components/PatientAge";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import type { Patient } from "@/modules/patients/types";

type PatientPlateProps = {
  patient: Patient;
  className?: string;
};

// A patient's identity at a glance: photo and name, then the facts as plain label/value text.
// Leads the edit page, so staff can check they have the right person before changing anything.
export function PatientPlate({ patient, className }: PatientPlateProps) {
  const facts: { term: string; value: React.ReactNode }[] = [
    { term: "Patient ID", value: <span className="font-extrabold font-stretch-expanded">{patient.id}</span> },
    { term: "Born", value: formatDate(patient.dateOfBirth) },
    {
      term: "Age",
      value: (
        <Suspense fallback="…">
          <PatientAge dateOfBirth={patient.dateOfBirth} />
        </Suspense>
      ),
    },
    { term: "Phone", value: patient.phone },
  ];

  return (
    <section
      aria-label={`Patient record: ${patient.fullName}`}
      className={cn(
        "flex animate-rise flex-wrap items-center gap-6 rounded-[18px] border border-line bg-surface p-6 shadow-card",
        className,
      )}
    >
      <PatientPhoto photoUrl={patient.photoUrl} patientName={patient.fullName} size="large" />
      <div className="flex min-w-0 flex-[1_1_16rem] flex-col gap-3">
        <p className="text-2xl leading-tight font-extrabold text-ink">{patient.fullName}</p>
        <dl className="flex flex-wrap gap-x-8 gap-y-2.5 tabular-nums">
          {facts.map((fact) => (
            <div key={fact.term}>
              <dt className="text-[13px] text-muted">{fact.term}</dt>
              <dd className="mt-0.5 text-base font-semibold whitespace-nowrap text-ink">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
