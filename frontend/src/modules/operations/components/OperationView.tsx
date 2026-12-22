import Link from "next/link";
import { notFound } from "next/navigation";
import { Board } from "@/components/ui/Board";
import { BoardSection } from "@/components/ui/BoardSection";
import { getButtonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { StatusToast } from "@/components/ui/StatusToast";
import { formatDateTime } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { formatDoctorName } from "@/modules/doctors/types";
import { getOperationById } from "@/modules/operations/api";
import { OperationStatusTag } from "@/modules/operations/components/OperationStatusTag";
import type { OperationStatus } from "@/modules/operations/types";
import { getOperationUrl } from "@/modules/operations/urls";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";

type OperationViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?done= after an action
};

const DONE_MESSAGES: Record<string, string> = {
  added: "Operation added to the patient's history.",
  saved: "Changes saved.",
};

const NO_OUTCOME: Record<OperationStatus, string> = {
  scheduled: "Written after the operation. The patient can read it.",
  completed: "Not written.",
  cancelled: "None. This operation was cancelled.",
};

// One operation: the patient, the time, the team and what came of it.
export async function OperationView({ params, searchParams }: OperationViewProps) {
  const [{ id }, { done }] = await Promise.all([params, searchParams]);
  const operationId = parseId(id);
  const operation = operationId ? await getOperationById(operationId) : null;
  if (!operation) notFound();

  const user = await getCurrentUser();
  const message = DONE_MESSAGES[String(done)];

  return (
    <>
      <PageHeader
        backLink={{ href: "/operations", label: "Back to operations" }}
        title={operation.name}
        description={<OperationStatusTag operation={operation} />}
        actions={
          can(user, "editOperations") && (
            <Link href={`${getOperationUrl(operation.id)}/edit`} className={getButtonClasses()}>
              {operation.status === "scheduled" ? "Edit or record outcome" : "Edit operation"}
            </Link>
          )
        }
      />
      <Board className="grid animate-rise gap-x-10 gap-y-7 sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)]">
        <PatientIdentity patient={operation.patient} isLinked detail={formatDateTime(operation.scheduledAt)} />
        <section aria-labelledby="team-title">
          <h2 id="team-title" className="mb-2 font-display text-2xl font-bold">
            Team
          </h2>
          <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
            {operation.team.map(({ doctor, role }) => (
              <li key={doctor.id} className="flex items-center gap-4">
                <PersonPhoto photoUrl={doctor.photoUrl} name={doctor.fullName} />
                <div className="min-w-0 leading-tight">
                  <Link
                    href={`/doctors/${doctor.id}`}
                    className="font-semibold text-ink underline decoration-field-line hover:decoration-ink"
                  >
                    {formatDoctorName(doctor)}
                  </Link>
                  <p className="text-base text-muted">{role}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        {operation.notes && <BoardSection title="Notes">{operation.notes}</BoardSection>}
        <BoardSection title="Outcome">
          {operation.outcome ?? <span className="text-muted">{NO_OUTCOME[operation.status]}</span>}
        </BoardSection>
      </Board>
      {message && <StatusToast dismissHref={getOperationUrl(operation.id)}>{message}</StatusToast>}
    </>
  );
}
