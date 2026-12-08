import { Suspense } from "react";
import { formatDate } from "@/modules/patients/format";
import { PatientAge } from "@/modules/patients/components/PatientAge";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import type { Patient } from "@/modules/patients/types";

type PatientRecordCardProps = {
  patient: Patient;
};

// Every fact on one card, under a deep teal band: how a full record reads on the landing page.
export function PatientRecordCard({ patient }: PatientRecordCardProps) {
  const facts: { term: string; value: React.ReactNode }[] = [
    { term: "Patient ID", value: <span className="text-[22px] font-extrabold font-stretch-expanded">{patient.id}</span> },
    {
      term: "Born",
      value: (
        <>
          {formatDate(patient.dateOfBirth)} ·{" "}
          <Suspense fallback="…">
            <PatientAge dateOfBirth={patient.dateOfBirth} />
          </Suspense>
        </>
      ),
    },
    { term: "Sex", value: patient.sex === "female" ? "Female" : "Male" },
    { term: "Blood type", value: patient.bloodType ?? "Unknown" },
    { term: "National ID", value: patient.nationalId },
    { term: "Phone", value: patient.phone },
    { term: "Emergency phone", value: patient.emergencyPhone ?? "—" },
    { term: "Address", value: patient.address ?? "—" },
  ];

  return (
    <section
      aria-label={`Example patient record: ${patient.fullName}`}
      className="overflow-hidden rounded-[20px] border border-line bg-surface text-ink shadow-raised"
    >
      <div className="flex h-21 items-start justify-between bg-brand bg-dots px-5.5 py-4 [background-size:16px_16px]">
        <span className="text-[11px] font-bold tracking-[0.14em] text-brand-muted uppercase font-stretch-expanded">
          Patient record
        </span>
        <span className="size-2.5 animate-beacon rounded-full bg-beacon" />
      </div>
      <div className="flex flex-col gap-4.5 px-5.5 pb-6">
        <div className="-mt-10 flex items-end gap-3.5">
          <PatientPhoto
            photoUrl={patient.photoUrl}
            patientName={patient.fullName}
            size="feature"
            className="border-5 border-surface"
          />
          <p className="mb-1.5 text-[22px] font-extrabold">{patient.fullName}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-5 gap-y-3.5 tabular-nums">
          {facts.map((fact) => (
            <div key={fact.term} className="flex flex-col gap-0.5">
              <dt className="text-xs font-semibold text-muted">{fact.term}</dt>
              <dd className="text-[15px] font-semibold">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
