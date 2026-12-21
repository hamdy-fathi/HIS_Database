import Link from "next/link";
import { Suspense } from "react";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { NumberPlate } from "@/components/ui/NumberPlate";
import { formatDate } from "@/modules/patients/format";
import { getEditPatientUrl } from "@/modules/patients/list-url";
import { getRecordCompleteness } from "@/modules/patients/record";
import { PatientAge } from "@/modules/patients/components/PatientAge";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { PatientRowActions } from "@/modules/patients/components/PatientRowActions";
import { RecordKidney } from "@/modules/patients/components/RecordKidney";
import type { Patient } from "@/modules/patients/types";

type PatientsTableProps = {
  patients: Patient[];
  page: number; // the list page shown now, so edit and delete come back to it
  highlightedPatientId?: number | null; // the record that was just registered or saved
  arrivedPatientId?: number | null; // just registered: their ID plate drops into place
  emptyState: React.ReactNode;
};

// One row per patient: photo, name, ID plate, date of birth, phone, national ID, and how complete
// the record is. A click anywhere on the row opens the patient.
export function PatientsTable({ patients, page, highlightedPatientId, arrivedPatientId, emptyState }: PatientsTableProps) {
  const columns: Column<Patient>[] = [
    {
      header: "Patient",
      cell: (patient) => (
        <div className="flex items-center gap-3.5">
          <PatientPhoto photoUrl={patient.photoUrl} patientName={patient.fullName} />
          <div className="leading-tight">
            {/* The link stretches over the whole row (after:inset-0), so a click anywhere opens the
                patient, while it stays a real link: keyboard, middle-click and screen readers work. */}
            <Link
              href={getEditPatientUrl(patient.id, { page })}
              className="font-semibold text-ink no-underline after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-focus"
            >
              {patient.fullName}
            </Link>
            <p className="text-base text-muted capitalize">{patient.sex}</p>
          </div>
        </div>
      ),
    },
    {
      header: "ID",
      cell: (patient) => (
        <NumberPlate className={patient.id === arrivedPatientId ? "animate-plate [animation-delay:300ms]" : undefined}>
          {patient.id}
        </NumberPlate>
      ),
    },
    {
      header: "Date of birth",
      className: "hidden whitespace-nowrap sm:table-cell",
      cell: (patient) => (
        <div className="leading-tight">
          {formatDate(patient.dateOfBirth)}
          <p className="text-base text-muted">
            <Suspense fallback={null}>
              <PatientAge dateOfBirth={patient.dateOfBirth} />
            </Suspense>
          </p>
        </div>
      ),
    },
    {
      header: "Phone",
      className: "hidden whitespace-nowrap md:table-cell",
      cell: (patient) => patient.phone,
    },
    {
      header: "National ID",
      className: "hidden xl:table-cell",
      cell: (patient) => patient.nationalId,
    },
    {
      header: "Record",
      className: "hidden lg:table-cell",
      cell: (patient) => {
        const record = getRecordCompleteness(patient);
        return (
          <div className="flex items-center gap-2.5 leading-tight">
            <RecordKidney recorded={record.recorded} compact title={`${record.count} of 8 details recorded`} className="w-9" />
            <div>
              <p className="font-semibold">{record.count} of 8</p>
              <p className="max-w-44 text-[15px] text-muted">{record.missing.length > 0 ? `No ${record.missing.join(", ")}` : "Complete"}</p>
            </div>
          </div>
        );
      },
    },
    {
      header: "Actions",
      hideHeader: true,
      className: "w-px text-right whitespace-nowrap",
      cell: (patient) => <PatientRowActions patient={patient} editHref={getEditPatientUrl(patient.id, { page })} returnPage={page} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={patients}
      getRowKey={(patient) => String(patient.id)}
      highlightedRowKey={highlightedPatientId ? String(highlightedPatientId) : undefined}
      emptyState={emptyState}
    />
  );
}
