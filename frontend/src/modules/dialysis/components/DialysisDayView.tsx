import Link from "next/link";
import { TreatmentBay } from "@/components/illustrations/TreatmentBay";
import { getButtonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatePanel } from "@/components/ui/StatePanel";
import { StatusToast } from "@/components/ui/StatusToast";
import { addDays, getHospitalDate, isRealIsoDate } from "@/lib/dates";
import { MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getDaySessions } from "@/modules/dialysis/api";
import { DayControls } from "@/modules/dialysis/components/DayControls";
import { SessionsTable } from "@/modules/dialysis/components/SessionsTable";
import { getDialysisDayUrl } from "@/modules/dialysis/urls";

type DialysisDayViewProps = {
  params: Record<string, string | string[] | undefined>; // ?date= &done=
};

const DONE_MESSAGES: Record<string, string> = {
  scheduled: "Schedule created. Its first sessions are below; the rest follow until the decision's last day.",
  recorded: "Session saved.",
  missed: "Session marked as missed.",
  cancelled: "Session cancelled.",
};

// The API's dialysis page: every session on one day, by start time. The API lists one day at a time
// and has no list of schedules, so the mock's other tabs are not here.
export async function DialysisDayView({ params }: DialysisDayViewProps) {
  const today = getHospitalDate(new Date());
  const lastDay = addDays(today, MAX_BOOKING_DAYS_AHEAD);
  const date = typeof params.date === "string" && isRealIsoDate(params.date) && params.date <= lastDay ? params.date : today;
  const [user, sessions] = await Promise.all([getCurrentUser(), getDaySessions(date)]);
  const message = DONE_MESSAGES[String(params.done)];
  const waiting = sessions.filter((session) => session.status === "scheduled").length;

  return (
    <>
      <PageHeader
        title="Dialysis"
        description={`${sessions.length} ${sessions.length === 1 ? "session" : "sessions"}, ${waiting} still to record.`}
        actions={
          can(user, "planDialysis") && (
            <Link href="/dialysis/schedules/new" className={getButtonClasses()}>
              Create schedule
            </Link>
          )
        }
      />
      <DayControls date={date} today={today} lastDay={lastDay} />
      <SessionsTable
        sessions={sessions}
        today={today}
        emptyState={
          <StatePanel
            picture={
              <svg viewBox="-190 -290 460 300" aria-hidden="true" className="h-28 w-auto">
                <TreatmentBay figure={null} />
              </svg>
            }
            title={date === today ? "No sessions today" : "No sessions on this day"}
            description="Sessions are made from each patient's schedule, until the last day of the doctor's decision."
          />
        }
      />
      {message && <StatusToast dismissHref={getDialysisDayUrl(date)}>{message}</StatusToast>}
    </>
  );
}
