import { Suspense } from "react";
import { Board } from "@/components/ui/Board";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { DetailList } from "@/components/ui/DetailList";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { formatDate } from "@/lib/dates";
import { PatientAge } from "@/modules/patients/components/PatientAge";
import { RecordKidney } from "@/modules/patients/components/RecordKidney";
import { getRecordCompleteness } from "@/modules/patients/record";
import type { Patient } from "@/modules/patients/types";

type PatientBoardProps = {
  patient: Patient;
  isWide?: boolean; // across the whole page instead of in one of its columns
  children?: React.ReactNode; // under the details, e.g. the dialysis schedule
};

// The patient's record on its board: the photo, how complete the record is, and the details.
export function PatientBoard({ patient, isWide = false, children }: PatientBoardProps) {
  const record = getRecordCompleteness(patient);
  const details = [
    {
      label: "Born",
      value: (
        <>
          {formatDate(patient.dateOfBirth)},{" "}
          <Suspense fallback={null}>
            <PatientAge dateOfBirth={patient.dateOfBirth} />
          </Suspense>
        </>
      ),
    },
    { label: "Sex", value: patient.sex === "female" ? "Female" : "Male" },
    { label: "Blood type", value: patient.bloodType },
    { label: "Phone", value: patient.phone },
    { label: "Emergency", value: patient.emergencyPhone },
    { label: "Address", value: patient.address },
    { label: "National ID", value: patient.nationalId },
  ];

  const portrait = (
    <div className="flex items-center justify-between gap-4">
      <PersonPhoto photoUrl={patient.photoUrl} name={patient.fullName} size="large" />
      <RecordKidney recorded={record.recorded} centre={String(patient.id)} title={`${record.count} of 8 details recorded`} className="w-40" />
    </div>
  );

  if (isWide) {
    return (
      <Board className="grid gap-x-12 gap-y-6 sm:p-7 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
        {portrait}
        <DetailGrid details={details} className="self-center" />
        {children && <div className="lg:col-span-2">{children}</div>}
      </Board>
    );
  }
  return (
    <Board className="flex flex-col gap-6 sm:p-7">
      {portrait}
      <DetailList details={details} />
      {children}
    </Board>
  );
}
