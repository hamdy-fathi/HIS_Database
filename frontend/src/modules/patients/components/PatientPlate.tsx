import { Suspense } from "react";
import { LiveryBand } from "@/components/ui/LiveryBand";
import { cn } from "@/lib/cn";
import { formatDate } from "@/modules/patients/format";
import { PatientAge } from "@/modules/patients/components/PatientAge";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import type { Patient } from "@/modules/patients/types";

type PatientPlateProps = {
  patient: Patient;
  label?: string; // e.g. "Sample record" on the landing page
  showAge?: boolean; // the sample on the landing page has no age
  showBand?: boolean; // the livery band along the bottom (off on the landing page)
  className?: string;
};

// A patient's identity at a glance: photo and name, then the facts as plain label/value text.
// Leads the edit page, and shows a sample record on the landing page.
export function PatientPlate({ patient, label, showAge = false, showBand = true, className }: PatientPlateProps) {
  const facts: { term: string; value: React.ReactNode }[] = [
    { term: "Patient ID", value: patient.id },
    { term: "Born", value: formatDate(patient.dateOfBirth) },
    ...(showAge
      ? [
          {
            term: "Age",
            value: (
              <Suspense fallback="…">
                <PatientAge dateOfBirth={patient.dateOfBirth} />
              </Suspense>
            ),
          },
        ]
      : []),
    { term: "Phone", value: patient.phone },
  ];

  return (
    <section
      aria-label={`Patient record: ${patient.fullName}`}
      className={cn("relative overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-slate-900/5", className)}
    >
      {label && <p className="absolute top-4 right-5 text-sm font-semibold text-red-700">{label}</p>}
      <div className="flex items-center gap-6 p-6">
        <PatientPhoto photoUrl={patient.photoUrl} patientName={patient.fullName} size="large" />
        <div className="min-w-0 flex-1">
          <p className="text-2xl leading-tight font-bold text-slate-950">{patient.fullName}</p>
          <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-3 tabular-nums">
            {facts.map((fact) => (
              <div key={fact.term}>
                <dt className="text-sm text-slate-500">{fact.term}</dt>
                <dd className="font-semibold whitespace-nowrap text-slate-900">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      {showBand && <LiveryBand size="thin" />}
    </section>
  );
}
