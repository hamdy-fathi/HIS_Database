import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPatientById, getPatients } from "@/modules/patients/api";
import { PatientSearch } from "@/modules/patients/components/PatientSearch";
import { PatientsHelp } from "@/modules/patients/components/PatientsHelp";
import { PatientsEmptyState } from "@/modules/patients/components/PatientsEmptyState";
import { PatientsPagination } from "@/modules/patients/components/PatientsPagination";
import { PatientsStatusBanner } from "@/modules/patients/components/PatientsStatusBanner";
import { PatientsTable } from "@/modules/patients/components/PatientsTable";
import { getPatientsListUrl, parsePage, parsePatientId, parseQuery } from "@/modules/patients/list-url";

type PatientsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const STATUSES = ["created", "updated", "deleted"] as const;

// The whole patient list. It reads the URL (page, search, status), so the page renders it
// inside <Suspense>: that keeps the URL out of the shared App Shell (Next.js instant navigation).
export async function PatientsListView({ searchParams }: PatientsListViewProps) {
  const params = await searchParams;
  const query = parseQuery(params.q);
  const result = await getPatients({ page: parsePage(params.page), query });

  // ?updated=1025 (or created / deleted) after a save: say what happened and highlight the row.
  const status = STATUSES.find((name) => parsePatientId(params[name]) !== null);
  const statusPatientId = status ? parsePatientId(params[status]) : null;
  const statusPatient =
    status && status !== "deleted" && statusPatientId ? await getPatientById(statusPatientId) : null;

  const description = query
    ? `${result.totalPatients} ${result.totalPatients === 1 ? "patient matches" : "patients match"} “${query}”.`
    : `${result.totalPatients} registered patients, newest first.`;

  return (
    <>
      <PageHeader
        title="Patients"
        description={description}
        actions={
          <div className="flex items-center gap-2">
            <PatientsHelp />
            <Link href="/patients/new" className={getButtonClasses()}>
              <Icon name="userPlus" className="size-4" />
              Register patient
            </Link>
          </div>
        }
      />

      {status && statusPatientId && (
        <PatientsStatusBanner
          status={status}
          patientId={statusPatientId}
          patientName={statusPatient?.fullName ?? null}
          dismissHref={getPatientsListUrl({ page: result.page, query })}
        />
      )}

      <Card flush>
        <div className="border-b border-slate-100 px-4 py-3">
          <PatientSearch query={query} />
        </div>
        <PatientsTable
          patients={result.patients}
          page={result.page}
          query={query}
          highlightedPatientId={statusPatient?.id}
          emptyState={<PatientsEmptyState query={query} />}
        />
        <PatientsPagination
          page={result.page}
          totalPages={result.totalPages}
          totalPatients={result.totalPatients}
          firstIndex={result.firstIndex}
          shownCount={result.patients.length}
          query={query}
        />
      </Card>
    </>
  );
}
