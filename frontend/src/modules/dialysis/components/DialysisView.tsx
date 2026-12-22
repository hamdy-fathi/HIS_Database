import Link from "next/link";
import { TreatmentBay } from "@/components/illustrations/TreatmentBay";
import { getButtonClasses } from "@/components/ui/Button";
import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { SearchForm } from "@/components/ui/SearchForm";
import { StatePanel } from "@/components/ui/StatePanel";
import { ViewTabs } from "@/components/ui/ViewTabs";
import { getHospitalDate, getWeekdayName } from "@/lib/dates";
import { isMockMode } from "@/mocks/mode";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getSchedules, getSessions } from "@/modules/dialysis/api";
import { DialysisDayView } from "@/modules/dialysis/components/DialysisDayView";
import { SchedulesTable } from "@/modules/dialysis/components/SchedulesTable";
import { SessionsTable } from "@/modules/dialysis/components/SessionsTable";
import type { SessionPeriod } from "@/modules/dialysis/types";
import { getDialysisUrl, type DialysisView as ViewName } from "@/modules/dialysis/urls";
import { parsePage, parseQuery } from "@/modules/patients/list-url";

type DialysisViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?view= &q= &page= (the API: ?date=)
};

const VIEWS: { view: ViewName; label: string }[] = [
  { view: "today", label: "Today" },
  { view: "upcoming", label: "Upcoming" },
  { view: "past", label: "Past" },
  { view: "schedules", label: "Schedules" },
];

const PERIODS: SessionPeriod[] = ["today", "upcoming", "past"];

const EMPTY_TITLES: Record<ViewName, string> = {
  today: "No sessions today",
  upcoming: "No sessions planned",
  past: "No sessions yet",
  schedules: "Nobody has a schedule yet",
};

// The treatment room: today's sessions first, because that is what staff record; then the others,
// and the schedules they come from. The API lists one day at a time and has no list of schedules,
// so it shows the day view instead.
export async function DialysisView({ searchParams }: DialysisViewProps) {
  const params = await searchParams;
  if (!isMockMode) return <DialysisDayView params={params} />;

  const view = VIEWS.find((candidate) => candidate.view === params.view)?.view ?? "today";
  const query = parseQuery(params.q);
  const page = parsePage(params.page);
  const today = getHospitalDate(new Date());
  const [user, allSchedules, schedules, ...sessionPages] = await Promise.all([
    getCurrentUser(),
    getSchedules(),
    getSchedules(query),
    ...PERIODS.map((period) => getSessions({ period, query, page: period === view ? page : 1 })),
  ]);
  const activeCount = allSchedules.filter((schedule) => schedule.isActive).length;
  const result = sessionPages[PERIODS.indexOf(view as SessionPeriod)]; // none for the schedules
  const getCount = (name: ViewName) => (name === "schedules" ? schedules.length : sessionPages[PERIODS.indexOf(name)].total);

  const emptyState = query ? (
    <NoResultsPanel
      query={query}
      hint="The numbers on the other tabs show where this search finds someone. Otherwise check the spelling, or type the exact patient ID."
      showAllHref={getDialysisUrl(view)}
    />
  ) : (
    <StatePanel
      picture={
        <svg viewBox="-190 -290 460 300" aria-hidden="true" className="h-28 w-auto">
          <TreatmentBay figure={null} />
        </svg>
      }
      title={EMPTY_TITLES[view]}
      description="Sessions are made from each patient's schedule, four weeks ahead."
    />
  );

  return (
    <>
      <PageHeader
        title="Dialysis"
        description={`${getWeekdayName(today)}. ${activeCount} patients on a schedule.`}
        actions={
          can(user, "planDialysis") && (
            <Link href="/dialysis/schedules/new" className={getButtonClasses()}>
              Create schedule
            </Link>
          )
        }
      />
      <ViewTabs
        label="Sessions and schedules"
        // While searching, each tab says how many it found, so a patient with nothing today is still found.
        views={VIEWS.map(({ view: name, label }) => ({
          label,
          href: getDialysisUrl(name, { query }),
          count: query ? getCount(name) : undefined,
        }))}
        currentHref={getDialysisUrl(view, { query })}
      >
        <SearchForm isInline action="/dialysis" label="Patient name or ID" query={query} keep={view === "today" ? {} : { view }} />
      </ViewTabs>
      {!result ? (
        <SchedulesTable schedules={schedules} emptyState={emptyState} />
      ) : (
        <>
          <SessionsTable sessions={result.sessions} today={today} emptyState={emptyState} />
          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            totalItems={result.total}
            firstIndex={result.firstIndex}
            shownCount={result.sessions.length}
            getHref={(page) => getDialysisUrl(view, { query, page })}
          />
        </>
      )}
    </>
  );
}
