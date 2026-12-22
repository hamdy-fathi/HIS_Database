import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { Notice } from "@/components/ui/Notice";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusToast } from "@/components/ui/StatusToast";
import { formatDuration, formatWeekdayDate, getHospitalDate, isRealIsoDate, isRealTime, toTimestamp } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { isMockMode } from "@/mocks/mode";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { closeSessionAction, endScheduleFromSessionAction } from "@/modules/dialysis/actions";
import { getAvailableMachines, getLastCompletedSession, getScheduleById, getSessionById } from "@/modules/dialysis/api";
import { LastSession } from "@/modules/dialysis/components/LastSession";
import { RecordedSession } from "@/modules/dialysis/components/RecordedSession";
import { SessionForm } from "@/modules/dialysis/components/SessionForm";
import { SessionStatusTag } from "@/modules/dialysis/components/SessionStatusTag";
import { getDayLabel } from "@/modules/dialysis/labels";
import { SESSION_STATUSES } from "@/modules/dialysis/types";
import { getDialysisDayUrl, getDialysisUrl, getScheduleUrl, getSessionUrl } from "@/modules/dialysis/urls";
import { formatDoctorName } from "@/modules/doctors/types";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";

type SessionViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?date= (the API finds the session in that day) &done=
};

const DONE_MESSAGES: Record<string, string> = {
  ended: "Schedule ended. Its sessions that had not started yet were cancelled.",
};

// One dialysis session, to record it or correct what was recorded, with the last one's readings
// beside the new ones. The API has no GET for a schedule or the machines, so those are mock mode only;
// it changes only a scheduled session, and completes it once it has started.
export async function SessionView({ params, searchParams }: SessionViewProps) {
  const [{ id }, { date, done }] = await Promise.all([params, searchParams]);
  const sessionId = parseId(id);
  const sessionDate = typeof date === "string" && isRealIsoDate(date) ? date : null;
  const session = sessionId ? await getSessionById(sessionId, sessionDate) : null;
  if (!session) notFound();

  // The API shows the form (and so the last session beside it) only for a scheduled session.
  const showsForm = isMockMode || session.status === "scheduled";
  const [user, machines, lastSession, schedule] = await Promise.all([
    getCurrentUser(),
    isMockMode ? getAvailableMachines() : null,
    showsForm && session.patient ? getLastCompletedSession(session.patient, session.sessionDate) : null,
    isMockMode && session.scheduleId ? getScheduleById(session.scheduleId) : null,
  ]);
  // A machine that has gone for repair since still belongs to this session.
  const { machine } = session;
  const choices = machines && machine && !machines.some((available) => available.id === machine.id) ? [machine, ...machines] : machines;
  const backLink = !isMockMode
    ? { href: getDialysisDayUrl(session.sessionDate), label: "Back to the day's sessions" }
    : { href: session.scheduleId ? getScheduleUrl(session.scheduleId) : getDialysisUrl(), label: "Back to the schedule" };
  const hasStarted = isRealTime(session.plannedTime) && toTimestamp(session.sessionDate, session.plannedTime) <= new Date().toISOString();
  const isRecorded = session.status === "completed";
  const message = DONE_MESSAGES[String(done)];

  const closeButton = (status: "missed" | "cancelled") => (
    <ConfirmButton
      label={status === "missed" ? "Mark missed" : "Cancel session"}
      keepLabel="Keep it scheduled"
      pendingLabel="Saving…"
      title={status === "missed" ? "Mark this session missed?" : "Cancel this session?"}
      action={closeSessionAction.bind(null, session.id, session.sessionDate, status)}
    >
      <p>
        {status === "missed" ? "The patient did not come." : "The session will not take place."} It can&apos;t be
        recorded afterwards.
      </p>
    </ConfirmButton>
  );

  return (
    <>
      <PageHeader
        backLink={backLink}
        title="Dialysis session"
        description={<SessionStatusTag session={session} />}
        actions={
          // The mock ends a schedule on its own page.
          !isMockMode &&
          session.scheduleId &&
          can(user, "endSchedules") && (
            <ConfirmButton
              label="End schedule"
              keepLabel="Keep schedule"
              pendingLabel="Ending…"
              title="End this schedule?"
              action={endScheduleFromSessionAction.bind(null, session.scheduleId, session.id, session.sessionDate)}
            >
              <p>
                Every session of this schedule that has not started yet is cancelled. Sessions that have started stay, to
                be recorded. Only the supervising doctor or the ward staff can end it.
              </p>
            </ConfirmButton>
          )
        }
      />
      <div className="mb-7 grid animate-rise gap-x-10 gap-y-5 border-b-2 border-field-line pb-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)]">
        {session.patient ? (
          <PatientIdentity patient={session.patient} isLinked detail={formatDoctorName(session.doctor)} />
        ) : (
          <p className="font-display text-2xl leading-tight font-bold">Deleted patient record</p>
        )}
        <DetailGrid
          className="self-center"
          details={[
            { label: isRecorded && !isMockMode ? "Day" : "Planned for", value: `${formatWeekdayDate(session.sessionDate)}, ${session.plannedTime}` },
            { label: isRecorded && !isMockMode ? "Length" : "Planned length", value: formatDuration(session.plannedMinutes) },
            ...(schedule ? [{ label: "Schedule", value: schedule.days.map(getDayLabel).join(", ") }] : []),
          ]}
        />
      </div>
      {isMockMode ? (
        <SessionForm
          session={session}
          machines={choices}
          statuses={[...SESSION_STATUSES]}
          canBeCompleted={session.sessionDate <= getHospitalDate(new Date())}
          cancelHref={backLink.href}
          lastSession={<LastSession session={lastSession} />}
        />
      ) : session.status !== "scheduled" ? (
        <RecordedSession session={session} />
      ) : hasStarted ? (
        <>
          <SessionForm
            session={session}
            machines={null}
            statuses={["completed"]}
            canBeCompleted
            cancelHref={backLink.href}
            lastSession={<LastSession session={lastSession} />}
          />
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t-2 border-field-line pt-6">
            <p className="text-muted">The patient didn&apos;t come?</p>
            {closeButton("missed")}
          </div>
        </>
      ) : (
        <div className="flex animate-rise flex-col items-start gap-5">
          <Notice icon="clock">
            The readings can be recorded once the session has started, at {session.plannedTime} on{" "}
            {formatWeekdayDate(session.sessionDate)}. Until then it can be cancelled.
          </Notice>
          {closeButton("cancelled")}
        </div>
      )}
      {message && <StatusToast dismissHref={getSessionUrl(session.id, session.sessionDate)}>{message}</StatusToast>}
    </>
  );
}
