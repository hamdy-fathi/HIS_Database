import { notFound } from "next/navigation";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDuration, formatWeekdayDate, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getAvailableMachines, getLastCompletedSession, getScheduleById, getSessionById } from "@/modules/dialysis/api";
import { LastSession } from "@/modules/dialysis/components/LastSession";
import { SessionForm } from "@/modules/dialysis/components/SessionForm";
import { SessionStatusTag } from "@/modules/dialysis/components/SessionStatusTag";
import { getDayLabel } from "@/modules/dialysis/labels";
import { getDialysisUrl, getScheduleUrl } from "@/modules/dialysis/urls";
import { formatDoctorName } from "@/modules/doctors/types";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";

type SessionViewProps = {
  params: Promise<{ id: string }>;
};

// One dialysis session, to record it or correct what was recorded, with the last one's readings
// beside the new ones.
export async function SessionView({ params }: SessionViewProps) {
  const sessionId = parseId((await params).id);
  const session = sessionId ? await getSessionById(sessionId) : null;
  if (!session) notFound();

  const [machines, lastSession, schedule] = await Promise.all([
    getAvailableMachines(),
    getLastCompletedSession(session.patient.id, session.sessionDate),
    session.scheduleId ? getScheduleById(session.scheduleId) : null,
  ]);
  // A machine that has gone for repair since still belongs to this session.
  const { machine } = session;
  const choices = machine && !machines.some((available) => available.id === machine.id) ? [machine, ...machines] : machines;
  const backHref = session.scheduleId ? getScheduleUrl(session.scheduleId) : getDialysisUrl();

  return (
    <>
      <PageHeader
        backLink={{ href: backHref, label: "Back to the schedule" }}
        title="Dialysis session"
        description={<SessionStatusTag session={session} />}
      />
      <div className="mb-7 grid animate-rise gap-x-10 gap-y-5 border-b-2 border-field-line pb-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)]">
        <PatientIdentity patient={session.patient} isLinked detail={formatDoctorName(session.doctor)} />
        <DetailGrid
          className="self-center"
          details={[
            { label: "Planned for", value: `${formatWeekdayDate(session.sessionDate)}, ${session.plannedTime}` },
            { label: "Planned length", value: formatDuration(session.plannedMinutes) },
            ...(schedule ? [{ label: "Schedule", value: schedule.days.map(getDayLabel).join(", ") }] : []),
          ]}
        />
      </div>
      <SessionForm
        session={session}
        machines={choices}
        canBeCompleted={session.sessionDate <= getHospitalDate(new Date())}
        cancelHref={backHref}
        lastSession={<LastSession session={lastSession} />}
      />
    </>
  );
}
