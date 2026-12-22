import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { SearchForm } from "@/components/ui/SearchForm";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getPatientById, getPatients } from "@/modules/patients/api";
import { PatientsEmptyState } from "@/modules/patients/components/PatientsEmptyState";
import { PatientsStatusBanner } from "@/modules/patients/components/PatientsStatusBanner";
import { PatientsTable } from "@/modules/patients/components/PatientsTable";
import { getPatientsListUrl, parsePage, parsePatientId, parseQuery } from "@/modules/patients/list-url";

type PatientsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const STATUSES = ["created", "updated", "deleted"] as const;

// The whole patient list. It reads the URL (page, status), so the page renders it
// inside <Suspense>: that keeps the URL out of the shared App Shell (Next.js instant navigation).
export async function PatientsListView({ searchParams }: PatientsListViewProps) {
  const params = await searchParams;
  const query = parseQuery(params.q);
  const [user, result] = await Promise.all([getCurrentUser(), getPatients({ page: parsePage(params.page), query })]);

  // ?updated=1025 (or created / deleted) after a save: say what happened and highlight the row.
  const status = STATUSES.find((name) => parsePatientId(params[name]) !== null);
  const statusPatientId = status ? parsePatientId(params[status]) : null;
  const statusPatient =
    status && status !== "deleted" && statusPatientId ? await getPatientById(statusPatientId) : null;

  const description = query
    ? `${result.totalPatients} found for “${query}”.`
    : `${result.totalPatients} registered, newest first.`;

  return (
    <>
      <PageHeader
        title="Patients"
        description={description}
        actions={
          <Link href="/patients/new" className={getButtonClasses()}>
            Register patient
          </Link>
        }
      />

      <SearchForm action="/patients" label="Name or ID" query={query} />

      <div className="animate-rise [animation-delay:60ms]">
        <PatientsTable
          patients={result.patients}
          page={result.page}
          highlightedPatientId={statusPatient?.id}
          arrivedPatientId={status === "created" ? statusPatient?.id : null}
          canDelete={can(user, "deletePatients")}
          emptyState={<PatientsEmptyState query={query} />}
        />
        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          totalItems={result.totalPatients}
          firstIndex={result.firstIndex}
          shownCount={result.patients.length}
          getHref={(page) => getPatientsListUrl({ query, page })}
        />
      </div>

      {status && statusPatientId && (
        <PatientsStatusBanner
          status={status}
          patientId={statusPatientId}
          patientName={statusPatient?.fullName ?? null}
          dismissHref={getPatientsListUrl({ query, page: result.page })}
        />
      )}
    </>
  );
}
