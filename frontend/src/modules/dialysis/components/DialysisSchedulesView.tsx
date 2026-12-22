import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { getSchedules } from "@/modules/dialysis/api";
import { DialysisHeader } from "@/modules/dialysis/components/DialysisHeader";
import { DialysisTabs } from "@/modules/dialysis/components/DialysisTabs";
import { EmptyTreatmentRoom } from "@/modules/dialysis/components/EmptyTreatmentRoom";
import { SchedulesTable } from "@/modules/dialysis/components/SchedulesTable";
import { getSchedulesUrl } from "@/modules/dialysis/urls";

type DialysisSchedulesViewProps = {
  query: string; // the patient's name or ID
};

// The dialysis page's Schedules tab: every schedule, the active ones first.
export async function DialysisSchedulesView({ query }: DialysisSchedulesViewProps) {
  const schedules = await getSchedules(query);
  const activeCount = schedules.filter((schedule) => schedule.isActive).length;

  return (
    <>
      <DialysisHeader description={`${schedules.length} ${schedules.length === 1 ? "schedule" : "schedules"}, ${activeCount} active.`} />
      <DialysisTabs view="schedules" query={query} />
      <SchedulesTable
        schedules={schedules}
        emptyState={
          query ? (
            <NoResultsPanel query={query} hint="Check the spelling, or type the exact patient ID." showAllHref={getSchedulesUrl()} />
          ) : (
            <EmptyTreatmentRoom
              title="Nobody has a schedule yet"
              description="A schedule is made from a doctor's dialysis decision, and makes its sessions."
            />
          )
        }
      />
    </>
  );
}
