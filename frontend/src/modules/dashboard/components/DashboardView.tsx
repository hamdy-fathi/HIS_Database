import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate, getWeekdayName } from "@/lib/dates";
import { STATUS_LABELS, STATUS_TONES } from "@/modules/appointments/labels";
import { getAppointmentsUrl } from "@/modules/appointments/list-url";
import { getDashboard } from "@/modules/dashboard/api";
import { DashboardPanel } from "@/modules/dashboard/components/DashboardPanel";
import { DoctorVisitsChart } from "@/modules/dashboard/components/DoctorVisitsChart";
import { KeyFigures } from "@/modules/dashboard/components/KeyFigures";
import { MonthlyVisitsChart } from "@/modules/dashboard/components/MonthlyVisitsChart";
import { StatusDonut } from "@/modules/dashboard/components/StatusDonut";
import { WaitingList } from "@/modules/dashboard/components/WaitingList";
import { WeekAheadChart } from "@/modules/dashboard/components/WeekAheadChart";
import { SESSION_STATUS_LABELS, SESSION_STATUS_TONES } from "@/modules/dialysis/labels";

const VISIT_STATUSES = ["completed", "booked", "cancelled"] as const;
const SESSION_RESULTS = ["completed", "missed", "cancelled"] as const;

const wideClasses = "lg:col-span-2";
const emptyClasses = "grid min-h-44 flex-1 place-content-center rounded-[4px] bg-zebra px-5 text-center text-muted";

// The department at a glance: today's numbers; the week ahead beside what is waiting; then how the
// months have gone. Three columns, always split two to one, so every edge lines up.
export async function DashboardView() {
  const { today, weekAhead, waiting, totals, appointmentsByStatus, completedByMonth, completedByDoctor, recentSessions } =
    await getDashboard();
  const isWeekBooked = weekAhead.some((day) => day.visits + day.sessions + day.operations > 0);
  const hasVisits = VISIT_STATUSES.some((status) => appointmentsByStatus[status] > 0);
  const hasCompletedVisits = appointmentsByStatus.completed > 0;
  const hasRecentSessions = SESSION_RESULTS.some((status) => recentSessions[status] > 0);

  return (
    <>
      <PageHeader title="Dashboard" description={`${getWeekdayName(today.date)}, ${formatDate(today.date)}`} />
      <div className="flex animate-rise flex-col gap-4">
        <KeyFigures
          figures={[
            { label: "Visits today", value: today.visits, detail: "Booked and completed", href: "/appointments?period=today", icon: "calendar" },
            { label: "Dialysis today", value: today.sessions, detail: "Sessions in the treatment room", href: "/dialysis", icon: "drop" },
            { label: "Operations planned", value: totals.plannedOperations, detail: "From today on", href: "/operations", icon: "clock" },
            { label: "Patients on file", value: totals.patients, detail: `${totals.activeSchedules} on a dialysis schedule`, href: "/patients", icon: "idCard" },
          ]}
        />
        <div className="grid gap-4 lg:grid-cols-3">
          <DashboardPanel title="The next seven days" description="What is booked, without the cancelled ones" className={wideClasses}>
            {isWeekBooked ? <WeekAheadChart days={weekAhead} /> : <p className={emptyClasses}>Nothing is booked for these days yet.</p>}
          </DashboardPanel>
          <WaitingList waiting={waiting} />

          <DashboardPanel
            title="Completed visits by month"
            description={`Since ${formatDate(`${completedByMonth[0].month}-01`)}; this month so far`}
            className={wideClasses}
          >
            {hasCompletedVisits ? <MonthlyVisitsChart months={completedByMonth} /> : <p className={emptyClasses}>No visit is completed yet.</p>}
          </DashboardPanel>
          <DashboardPanel title="Dialysis sessions" description="How the last 30 days ended">
            {hasRecentSessions ? (
              <StatusDonut
                label="Dialysis sessions of the last 30 days by result"
                parts={SESSION_RESULTS.map((status) => ({
                  name: SESSION_STATUS_LABELS[status],
                  tone: SESSION_STATUS_TONES[status],
                  count: recentSessions[status],
                }))}
              />
            ) : (
              <p className={emptyClasses}>No session in the last 30 days.</p>
            )}
          </DashboardPanel>

          <DashboardPanel title="Completed visits by doctor" description="All visits on file" className={wideClasses}>
            {hasCompletedVisits ? <DoctorVisitsChart doctors={completedByDoctor} /> : <p className={emptyClasses}>No visit is completed yet.</p>}
          </DashboardPanel>
          <DashboardPanel title="Visits by status" description="All visits on file">
            {hasVisits ? (
              <StatusDonut
                label="All visits by status"
                parts={VISIT_STATUSES.map((status) => ({
                  name: STATUS_LABELS[status],
                  tone: STATUS_TONES[status],
                  count: appointmentsByStatus[status],
                  href: getAppointmentsUrl({ period: "all", status, doctorId: null, query: "" }),
                }))}
              />
            ) : (
              <p className={emptyClasses}>No visit is booked yet.</p>
            )}
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}
