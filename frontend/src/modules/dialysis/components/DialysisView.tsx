import { io } from "next/cache";
import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { StatusToast } from "@/components/ui/StatusToast";
import { getHospitalDate } from "@/lib/dates";
import { isMockMode } from "@/mocks/mode";
import { getSessions } from "@/modules/dialysis/api";
import { DialysisHeader } from "@/modules/dialysis/components/DialysisHeader";
import { DialysisSchedulesView } from "@/modules/dialysis/components/DialysisSchedulesView";
import { DialysisTabs } from "@/modules/dialysis/components/DialysisTabs";
import { EmptyTreatmentRoom } from "@/modules/dialysis/components/EmptyTreatmentRoom";
import { SessionFilterBar } from "@/modules/dialysis/components/SessionFilterBar";
import { SessionsTable } from "@/modules/dialysis/components/SessionsTable";
import { getSessionsUrl, isFiltered, parseSessionFilters } from "@/modules/dialysis/urls";
import { parsePage, parseQuery } from "@/modules/patients/list-url";

type DialysisViewProps = {
  // Sessions: ?from= &to= &status= &q= &page= (&done= after recording one). Schedules: ?view=schedules &q=
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const DONE_MESSAGES: Record<string, string> = {
  recorded: "Session saved.",
  missed: "Session marked as missed.",
  cancelled: "Session cancelled.",
};

// Every dialysis session, the latest day first, until someone filters them; and, on the other tab,
// the schedules they come from.
export async function DialysisView({ searchParams }: DialysisViewProps) {
  const params = await searchParams;
  if (params.view === "schedules") return <DialysisSchedulesView query={parseQuery(params.q)} />;

  const filters = parseSessionFilters(params);
  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());
  const result = await getSessions({ ...filters, page: parsePage(params.page) });
  const message = DONE_MESSAGES[String(params.done)];
  const noun = result.total === 1 ? "session" : "sessions";

  return (
    <>
      <DialysisHeader description={isFiltered(filters) ? `${result.total} ${noun} match.` : `${result.total} ${noun} in all.`} />
      <DialysisTabs view="sessions" />
      <SessionFilterBar filters={filters} today={today} />
      <SessionsTable
        sessions={result.sessions}
        today={today}
        emptyState={
          isFiltered(filters) ? (
            <EmptyTreatmentRoom
              title="No sessions match"
              description="Try other days, another status, or check the patient's name or ID."
              actions={
                <Link href={getSessionsUrl()} className={getButtonClasses({ variant: "quiet" })}>
                  Show all sessions
                </Link>
              }
            />
          ) : (
            <EmptyTreatmentRoom
              title="No sessions yet"
              description={
                isMockMode
                  ? "Sessions are made from each patient's schedule, four weeks ahead."
                  : "Sessions are made from each patient's schedule, until the last day of the doctor's decision."
              }
            />
          )
        }
      />
      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        totalItems={result.total}
        firstIndex={result.firstIndex}
        shownCount={result.sessions.length}
        getHref={(page) => getSessionsUrl(filters, page)}
      />
      {message && <StatusToast dismissHref={getSessionsUrl()}>{message}</StatusToast>}
    </>
  );
}
