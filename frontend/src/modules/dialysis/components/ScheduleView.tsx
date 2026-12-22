import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Board } from "@/components/ui/Board";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusTag } from "@/components/ui/StatusTag";
import { StatusToast } from "@/components/ui/StatusToast";
import { getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { endScheduleAction } from "@/modules/dialysis/actions";
import { getScheduleById, getScheduleSessions } from "@/modules/dialysis/api";
import { ScheduleDetails } from "@/modules/dialysis/components/ScheduleDetails";
import { SessionsTable } from "@/modules/dialysis/components/SessionsTable";
import { getSchedulesUrl, getScheduleUrl } from "@/modules/dialysis/urls";
import { PatientIdentity } from "@/modules/patients/components/PatientIdentity";

type ScheduleViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?done= after an action
};

const DONE_MESSAGES: Record<string, string> = {
  created: "Schedule created. Its sessions are below.",
  ended: "Schedule ended. The sessions still to come were cancelled.",
  recorded: "Session saved.",
};

// One patient's schedule and its sessions: today and later first, then the past.
export async function ScheduleView({ params, searchParams }: ScheduleViewProps) {
  const [{ id }, { done }] = await Promise.all([params, searchParams]);
  const scheduleId = parseId(id);
  const schedule = scheduleId ? await getScheduleById(scheduleId) : null;
  if (!schedule) notFound();

  const [user, sessions] = await Promise.all([getCurrentUser(), getScheduleSessions(schedule.id)]);
  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());
  const comingSessions = sessions.filter((session) => session.sessionDate >= today);
  const pastSessions = sessions.filter((session) => session.sessionDate < today).reverse();
  const message = DONE_MESSAGES[String(done)];

  return (
    <>
      <PageHeader
        backLink={{ href: getSchedulesUrl(), label: "Back to schedules" }}
        title="Dialysis schedule"
        description={<StatusTag tone={schedule.isActive ? "done" : "stopped"}>{schedule.isActive ? "Active" : "Ended"}</StatusTag>}
        actions={
          schedule.isActive &&
          can(user, "endSchedules") && (
            <ConfirmButton
              label="End schedule"
              keepLabel="Keep schedule"
              pendingLabel="Ending…"
              title="End this schedule?"
              action={endScheduleAction.bind(null, schedule.id)}
            >
              <p>
                {schedule.patient.fullName}&apos;s sessions after today are cancelled. Past sessions, and today&apos;s, stay
                as they are.
              </p>
            </ConfirmButton>
          )
        }
      />
      <Board className="grid animate-rise items-start gap-x-[4%] gap-y-6 sm:p-7 lg:grid-cols-2">
        <PatientIdentity patient={schedule.patient} isLinked />
        <ScheduleDetails schedule={schedule} />
      </Board>

      <h2 className="mt-10 mb-3 font-display text-3xl font-bold">Today and later</h2>
      <SessionsTable
        sessions={comingSessions}
        today={today}
        hidePatient
        emptyState={<p className="text-muted">No sessions are planned.</p>}
      />
      {pastSessions.length > 0 && (
        <>
          <h2 className="mt-10 mb-3 font-display text-3xl font-bold">Past sessions</h2>
          <SessionsTable sessions={pastSessions} today={today} hidePatient emptyState={null} />
        </>
      )}
      {message && <StatusToast dismissHref={getScheduleUrl(schedule.id)}>{message}</StatusToast>}
    </>
  );
}
