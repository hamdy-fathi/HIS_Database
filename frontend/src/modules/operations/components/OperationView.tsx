import { io } from "next/cache";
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
import { isMockMode } from "@/mocks/mode";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { formatDoctorName } from "@/modules/doctors/types";
import { getOperationById } from "@/modules/operations/api";
import { getOperationChanges, type OperationChanges } from "@/modules/operations/changes";
import { OperationStatusTag } from "@/modules/operations/components/OperationStatusTag";
import type { OperationStatus } from "@/modules/operations/types";
import { getEditOperationUrl, getOperationUrl } from "@/modules/operations/urls";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";
import { getPatientUrl } from "@/modules/patients/list-url";

type OperationViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?patient= (the API finds it there) &done=
};

const DONE_MESSAGES: Record<string, string> = {
  added: "Operation added to the patient's history.",
  saved: "Changes saved.",
  booked: "Operation booked. The doctor who decided it is on its team.",
  recorded: "Operation recorded in the patient's history.",
  team: "Doctor added to the team.",
  removed: "Doctor removed from the team.",
  renamed: "Name changed.",
  moved: "Operation moved to the new time.",
};

const NO_OUTCOME: Record<OperationStatus, string> = {
  scheduled: "Written after the operation. The patient can read it.",
  completed: "Not written.",
  cancelled: "None. This operation was cancelled.",
};

// The API's edit page holds only what this person may do.
function getChangeLabel({ canRecord, canMove, canRename }: OperationChanges): string {
  if (canRecord) return "Record outcome or edit";
  if (canMove) return "Change time or name";
  if (canRename) return "Change name";
  return "Change team";
}

// One operation: the patient, the time, the team and what came of it.
export async function OperationView({ params, searchParams }: OperationViewProps) {
  const [{ id }, { done }] = await Promise.all([params, searchParams]);
  const operationId = parseId(id);
  const operation = operationId ? await getOperationById(operationId) : null;
  if (!operation) notFound();

  const user = await getCurrentUser();
  await io(); // "now" belongs to this request, not to a prerender
  const changes = getOperationChanges(user, operation, new Date().toISOString());
  const canChange = Object.values(changes).some(Boolean);
  const message = DONE_MESSAGES[String(done)];
  const operationUrl = getOperationUrl(operation.id, operation.patient.id);
  // Someone who may not see the list goes back to the patient instead.
  const backLink = can(user, "viewOperations")
    ? { href: "/operations", label: "Back to operations" }
    : { href: getPatientUrl(operation.patient.id), label: `Back to ${operation.patient.fullName}` };

  return (
    <>
      <PageHeader
        backLink={backLink}
        title={operation.name}
        description={<OperationStatusTag operation={operation} />}
        actions={
          canChange && (
            <Link href={getEditOperationUrl(operation.id, operation.patient.id)} className={getButtonClasses()}>
              {isMockMode ? (operation.status === "scheduled" ? "Edit or record outcome" : "Edit operation") : getChangeLabel(changes)}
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
      {message && <StatusToast dismissHref={operationUrl}>{message}</StatusToast>}
    </>
  );
}
