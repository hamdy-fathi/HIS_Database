import Link from "next/link";
import { notFound } from "next/navigation";
import { Board } from "@/components/ui/Board";
import { BoardSection } from "@/components/ui/BoardSection";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusToast } from "@/components/ui/StatusToast";
import { formatDateTime, formatDuration, getMinutesBetween } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getAppointmentById, getFollowUps } from "@/modules/appointments/api";
import { AppointmentNextSteps } from "@/modules/appointments/components/AppointmentNextSteps";
import { AppointmentStatusTag } from "@/modules/appointments/components/AppointmentStatusTag";
import { TYPE_LABELS } from "@/modules/appointments/labels";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import { formatDoctorName } from "@/modules/doctors/types";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";

type AppointmentViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?done= after an action, &decision= &treatment= after a decision
};

const DONE_MESSAGES: Record<string, string> = {
  booked: "Visit booked.",
  moved: "Visit moved to its new time.",
  cancelled: "Visit cancelled.",
  completed: "Visit completed and added to the patient's history.",
  decided: "Decision saved in the patient's history.",
};

// One visit: who, when and with whom across the board, what came of it, and below it what can be
// done next.
export async function AppointmentView({ params, searchParams }: AppointmentViewProps) {
  const [{ id }, { done, decision, treatment }] = await Promise.all([params, searchParams]);
  const appointmentId = parseId(id);
  const appointment = appointmentId ? await getAppointmentById(appointmentId) : null;
  if (!appointment) notFound();

  const [original, followUps] = await Promise.all([
    appointment.followUpOfId ? getAppointmentById(appointment.followUpOfId) : null,
    getFollowUps(appointment.id),
  ]);
  const linkClasses = "text-ink underline decoration-field-line hover:decoration-ink";
  const decisionId = parseId(decision); // after a decision: its number, for reception
  const message =
    done === "decided" && decisionId
      ? `Decision number ${decisionId} saved in the patient's history. Reception needs this number to ${
          treatment === "operation" ? "book the operation" : "plan the dialysis sessions"
        }.`
      : DONE_MESSAGES[String(done)];

  return (
    <>
      <PageHeader
        backLink={{ href: "/appointments", label: "Back to appointments" }}
        title={TYPE_LABELS[appointment.type]}
        description={<AppointmentStatusTag appointment={appointment} />}
      />
      <Board className="grid animate-rise gap-x-10 gap-y-7 sm:p-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)]">
        {appointment.patient ? (
          <PatientIdentity patient={appointment.patient} isLinked />
        ) : (
          <p className="font-display text-2xl leading-tight font-bold">
            Deleted patient record
            <span className="mt-1 block font-sans text-base font-normal text-muted">The visit stays on file without the patient.</span>
          </p>
        )}
        <DetailGrid
          details={[
            { label: "When", value: formatDateTime(appointment.scheduledAt) },
            { label: "Length", value: formatDuration(getMinutesBetween(appointment.scheduledAt, appointment.endsAt)) },
            {
              label: "Doctor",
              value: (
                <Link href={`/doctors/${appointment.doctor.id}`} className={linkClasses}>
                  {formatDoctorName(appointment.doctor)}
                </Link>
              ),
            },
            ...(original
              ? [
                  {
                    label: "Follows",
                    value: (
                      <Link href={getAppointmentUrl(original.id)} className={linkClasses}>
                        {TYPE_LABELS[original.type]}, {formatDateTime(original.scheduledAt)}
                      </Link>
                    ),
                  },
                ]
              : []),
            ...(followUps.length > 0
              ? [
                  {
                    label: followUps.length === 1 ? "Follow-up" : "Follow-ups",
                    value: followUps.map((followUp) => (
                      <Link key={followUp.id} href={getAppointmentUrl(followUp.id)} className={`block w-fit ${linkClasses}`}>
                        {formatDateTime(followUp.scheduledAt)}
                      </Link>
                    )),
                  },
                ]
              : []),
            { label: "Booked on", value: formatDateTime(appointment.bookedAt) },
            ...(appointment.pricePaid ? [{ label: "Paid", value: `${appointment.pricePaid} EGP` }] : []),
          ]}
        />
        {appointment.notes && <BoardSection title="Notes">{appointment.notes}</BoardSection>}
        {appointment.outcome && <BoardSection title="Outcome">{appointment.outcome}</BoardSection>}
      </Board>
      <AppointmentNextSteps appointment={appointment} />
      {message && <StatusToast dismissHref={getAppointmentUrl(appointment.id)}>{message}</StatusToast>}
    </>
  );
}
