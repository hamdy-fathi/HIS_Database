import Link from "next/link";
import { Suspense } from "react";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { formatDate } from "@/modules/patients/format";
import { getEditPatientUrl } from "@/modules/patients/list-url";
import { PatientAge } from "@/modules/patients/components/PatientAge";
import { PatientPhoto } from "@/modules/patients/components/PatientPhoto";
import { PatientRowMenu } from "@/modules/patients/components/PatientRowMenu";
import type { Patient } from "@/modules/patients/types";

type PatientsTableProps = {
  patients: Patient[];
  page: number; // the list page and search shown now, so edit and delete come back to them
  query: string;
  highlightedPatientId?: number | null; // the record that was just registered or saved
  emptyState: React.ReactNode;
};

// One line per patient so a screen holds about 15 of them. Hierarchy comes from type alone:
// the bold name leads, everything else is regular or muted text.
export function PatientsTable({ patients, page, query, highlightedPatientId, emptyState }: PatientsTableProps) {
  const columns: Column<Patient>[] = [
    {
      header: "Patient",
      cell: (patient) => (
        <div className="flex items-center gap-3">
          <PatientPhoto photoUrl={patient.photoUrl} patientName={patient.fullName} />
          {/* The link stretches over the whole row (after:inset-0), so a click anywhere opens the
              patient, while it stays a real link: keyboard, middle-click and screen readers work. */}
          <Link
            href={getEditPatientUrl(patient.id, { page, query })}
            className="font-semibold text-slate-950 after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-primary-500 sm:whitespace-nowrap"
          >
            {patient.fullName}
          </Link>
        </div>
      ),
    },
    {
      header: "ID",
      cell: (patient) => <span className="text-slate-600">{patient.id}</span>,
    },
    {
      header: "Date of birth",
      className: "hidden sm:table-cell",
      cell: (patient) => (
        <span className="whitespace-nowrap text-slate-700">
          {formatDate(patient.dateOfBirth)}
          <span className="text-slate-500">
            {" · "}
            <Suspense fallback={null}>
              <PatientAge dateOfBirth={patient.dateOfBirth} />
            </Suspense>
          </span>
        </span>
      ),
    },
    {
      header: "Phone",
      className: "hidden md:table-cell",
      cell: (patient) => <span className="whitespace-nowrap text-slate-700">{patient.phone}</span>,
    },
    {
      header: "Email",
      className: "hidden lg:table-cell",
      cell: (patient) =>
        patient.email ? (
          <span className="text-slate-700">{patient.email}</span>
        ) : (
          <span className="text-slate-400">
            <span aria-hidden="true">—</span>
            <span className="sr-only">No email</span>
          </span>
        ),
    },
    {
      header: "Actions",
      hideHeader: true,
      className: "w-px text-right",
      cell: (patient) => (
        <PatientRowMenu
          patient={patient}
          editHref={getEditPatientUrl(patient.id, { page, query })}
          returnPage={page}
          returnQuery={query}
        />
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
