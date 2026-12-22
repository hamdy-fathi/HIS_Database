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
import { RescheduleOperationForm } from "@/modules/operations/components/RescheduleOperationForm";
import { TeamMemberForm } from "@/modules/operations/components/TeamMemberForm";
import { getOperationUrl } from "@/modules/operations/urls";

type EditOperationViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?patient= (the API finds it there)
};

// Mock mode edits the whole operation in one form. The API changes it in steps, each for its own
// people: a doctor of the team records the result and adds doctors; reception and the admin move it.
export async function EditOperationView({ params, searchParams }: EditOperationViewProps) {
  const [{ id }, { patient }] = await Promise.all([params, searchParams]);
  const operationId = parseId(id);
  const operation = operationId ? await getOperationById(operationId, parseId(patient)) : null;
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
  const now = new Date().toISOString();
  const today = getHospitalDate(now);
  const { canRecord, canAddDoctor, canMove } = getOperationChanges(user, operation, now);
  const freeDoctors = doctors.filter((doctor) => !operation.team.some((member) => member.doctor.id === doctor.id));

  return (
    <>
      {header}
      {canRecord || canAddDoctor ? (
        <FormColumns>
          {canRecord && (
            <OperationResultForm
              operationId={operation.id}
              patientId={operation.patient.id}
              hasStarted={operation.scheduledAt <= now}
              cancelHref={operationUrl}
            />
          )}
          {canAddDoctor && <TeamMemberForm operationId={operation.id} patientId={operation.patient.id} doctors={freeDoctors} />}
        </FormColumns>
      ) : canMove ? (
        <RescheduleOperationForm
          operationId={operation.id}
          patientId={operation.patient.id}
          scheduledAt={operation.scheduledAt}
          today={today}
          lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)}
          cancelHref={operationUrl}
        />
      ) : (
        <Notice icon="clock" className="animate-rise">
          {operation.status !== "scheduled"
            ? "This operation is recorded, so it can't be changed any more."
            : "You can't change this operation: a doctor of its team records it, and reception or the admin can move it until its time comes."}
        </Notice>
      )}
    </>
  );
}
