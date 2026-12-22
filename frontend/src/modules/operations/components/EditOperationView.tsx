import { io } from "next/cache";
import { notFound } from "next/navigation";
import { FormColumns } from "@/components/ui/FormColumns";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { isMockMode } from "@/mocks/mode";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { getCurrentUser } from "@/modules/auth/api";
import { getDoctors } from "@/modules/doctors/api";
import { getOperationById } from "@/modules/operations/api";
import { getOperationChanges } from "@/modules/operations/changes";
import { OperationForm } from "@/modules/operations/components/OperationForm";
import { OperationResultForm } from "@/modules/operations/components/OperationResultForm";
import { RenameOperationForm } from "@/modules/operations/components/RenameOperationForm";
import { RescheduleOperationForm } from "@/modules/operations/components/RescheduleOperationForm";
import { TeamMemberForm } from "@/modules/operations/components/TeamMemberForm";
import { TeamMembersList } from "@/modules/operations/components/TeamMembersList";
import { getOperationUrl } from "@/modules/operations/urls";

type EditOperationViewProps = {
  params: Promise<{ id: string }>;
};

// Mock mode edits the whole operation in one form. The API changes it in steps, each for its own
// people (operations/changes.ts): the team's doctors and the admin record the result and change the
// team; they and reception rename it; reception and the admin move it.
export async function EditOperationView({ params }: EditOperationViewProps) {
  const { id } = await params;
  const operationId = parseId(id);
  const operation = operationId ? await getOperationById(operationId) : null;
  if (!operation) notFound();

  const operationUrl = getOperationUrl(operation.id, operation.patient.id);
  const header = <PageHeader backLink={{ href: operationUrl, label: "Back to the operation" }} title="Edit operation" />;
  if (isMockMode) {
    return (
      <>
        {header}
        <OperationForm operation={operation} patient={operation.patient} doctors={await getDoctors()} cancelHref={operationUrl} />
      </>
    );
  }

  const [user, doctors] = await Promise.all([getCurrentUser(), getDoctors()]);
  await io(); // "now" belongs to this request, not to a prerender
  const now = new Date().toISOString();
  const today = getHospitalDate(now);
  const changes = getOperationChanges(user, operation, now);
  const { canRecord, canAddDoctor, canRemoveDoctor, canRename, canMove } = changes;
  const freeDoctors = doctors.filter((doctor) => !operation.team.some((member) => member.doctor.id === doctor.id));

  if (!Object.values(changes).some(Boolean)) {
    return (
      <>
        {header}
        <Notice icon="clock" className="animate-rise">
          {operation.status !== "scheduled"
            ? "This operation is recorded, so it can't be changed any more."
            : "You can't change this operation: a doctor of its team records it, and reception or the admin can move it until its time comes."}
        </Notice>
      </>
    );
  }

  return (
    <>
      {header}
      <div className="flex flex-col gap-12">
        {(canRecord || canAddDoctor) && (
          <FormColumns>
            {canRecord && (
              <OperationResultForm
                operationId={operation.id}
                patientId={operation.patient.id}
                cancelHref={operationUrl}
              />
            )}
            {canAddDoctor && (
              <div className="flex flex-col gap-10">
                <TeamMembersList operation={operation} canRemove={canRemoveDoctor} />
                <TeamMemberForm operationId={operation.id} patientId={operation.patient.id} doctors={freeDoctors} />
              </div>
            )}
          </FormColumns>
        )}
        {(canRename || canMove) && (
          <FormColumns>
            {canRename && <RenameOperationForm operationId={operation.id} patientId={operation.patient.id} name={operation.name} />}
            {canMove && (
              <RescheduleOperationForm
                operationId={operation.id}
                patientId={operation.patient.id}
                scheduledAt={operation.scheduledAt}
                today={today}
                lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)}
                cancelHref={operationUrl}
              />
            )}
          </FormColumns>
        )}
      </div>
    </>
  );
}
