import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { getPatientById, getPatients } from "@/modules/patients/api";
import { PatientsHelp } from "@/modules/patients/components/PatientsHelp";
import { PatientsEmptyState } from "@/modules/patients/components/PatientsEmptyState";
import { PatientsPagination } from "@/modules/patients/components/PatientsPagination";
import { PatientsStatusBanner } from "@/modules/patients/components/PatientsStatusBanner";
import { PatientsTable } from "@/modules/patients/components/PatientsTable";
import { getPatientsListUrl, parsePage, parsePatientId } from "@/modules/patients/list-url";

type PatientsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const STATUSES = ["created", "updated", "deleted"] as const;

// The whole patient list. It reads the URL (page, status), so the page renders it
// inside <Suspense>: that keeps the URL out of the shared App Shell (Next.js instant navigation).
export async function PatientsListView({ searchParams }: PatientsListViewProps) {
  const params = await searchParams;
  const result = await getPatients({ page: parsePage(params.page) });

  // ?updated=1025 (or created / deleted) after a save: say what happened and highlight the row.
  const status = STATUSES.find((name) => parsePatientId(params[name]) !== null);
  const statusPatientId = status ? parsePatientId(params[status]) : null;
  const statusPatient =
    status && status !== "deleted" && statusPatientId ? await getPatientById(statusPatientId) : null;

  const description = `${result.totalPatients} registered ${result.totalPatients === 1 ? "patient" : "patients"}, newest first.`;

  return (
    <>
      <PageHeader
        title="Patients"
        description={description}
        actions={
          <div className="flex items-center gap-2.5">
            <PatientsHelp />
            <Link href="/patients/new" className={getButtonClasses()}>
              <Icon name="userPlus" className="size-[19px]" />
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
          dismissHref={getPatientsListUrl({ page: result.page })}
        />
      )}

      <Card flush className="animate-rise [animation-delay:80ms]">
        <PatientsTable
          patients={result.patients}
          page={result.page}
          highlightedPatientId={statusPatient?.id}
          emptyState={<PatientsEmptyState />}
        />
        <PatientsPagination
          page={result.page}
          totalPages={result.totalPages}
          totalPatients={result.totalPatients}
          firstIndex={result.firstIndex}
          shownCount={result.patients.length}
        />
      </Card>
    </>
  );
}
