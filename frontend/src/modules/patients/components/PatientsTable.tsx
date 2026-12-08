import Link from "next/link";
import { Suspense } from "react";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Icon } from "@/components/ui/Icon";
import { formatDate } from "@/modules/patients/format";
import { getEditPatientUrl } from "@/modules/patients/list-url";
import { PatientAge } from "@/modules/patients/components/PatientAge";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { PatientRowMenu } from "@/modules/patients/components/PatientRowMenu";
import type { Patient } from "@/modules/patients/types";

type PatientsTableProps = {
  patients: Patient[];
  page: number; // the list page shown now, so edit and delete come back to it
  highlightedPatientId?: number | null; // the record that was just registered or saved
  emptyState: React.ReactNode;
};

// One line per patient so a screen holds about 15 of them. Hierarchy comes from type alone:
// the bold name leads, the ID is in the expanded brand lettering, everything else is regular text.
export function PatientsTable({ patients, page, highlightedPatientId, emptyState }: PatientsTableProps) {
  const columns: Column<Patient>[] = [
    {
      header: "Patient",
      cell: (patient) => (
        <div className="flex items-center gap-3.5">
          <PatientPhoto photoUrl={patient.photoUrl} patientName={patient.fullName} />
          {/* The link stretches over the whole row (after:inset-0), so a click anywhere opens the
              patient, while it stays a real link: keyboard, middle-click and screen readers work. */}
          <Link
            href={getEditPatientUrl(patient.id, { page })}
            className="font-bold text-ink no-underline transition-colors group-hover:text-primary-text after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary sm:whitespace-nowrap"
          >
            {patient.fullName}
          </Link>
        </div>
      ),
    },
    {
      header: "ID",
      cell: (patient) => (
        <span className="text-sm font-bold tracking-wide text-ink-2 font-stretch-expanded">{patient.id}</span>
      ),
    },
    {
      header: "Date of birth",
      className: "hidden sm:table-cell",
      cell: (patient) => (
        <span className="whitespace-nowrap">
          {formatDate(patient.dateOfBirth)}
          {" · "}
          <Suspense fallback={null}>
            <PatientAge dateOfBirth={patient.dateOfBirth} />
          </Suspense>
        </span>
      ),
    },
    {
      header: "Phone",
      className: "hidden md:table-cell",
      cell: (patient) => <span className="whitespace-nowrap">{patient.phone}</span>,
    },
    {
      header: "National ID",
      className: "hidden lg:table-cell",
      cell: (patient) => <span className="tracking-wide">{patient.nationalId}</span>,
    },
    {
      header: "Actions",
      hideHeader: true,
      className: "w-px py-2 text-right whitespace-nowrap",
      cell: (patient) => (
        <div className="flex items-center justify-end gap-1">
          {/* A hint that the whole row opens the patient; it slides in on hover. */}
          <Icon
            name="chevronRight"
            className="size-[18px] -translate-x-1.5 text-primary-text opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100"
          />
          <PatientRowMenu patient={patient} editHref={getEditPatientUrl(patient.id, { page })} returnPage={page} />
        </div>
      ),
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
