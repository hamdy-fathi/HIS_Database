import { SearchForm } from "@/components/ui/SearchForm";
import { ViewTabs } from "@/components/ui/ViewTabs";
import { getSchedulesUrl, getSessionsUrl, type DialysisView } from "@/modules/dialysis/urls";

type DialysisTabsProps = {
  view: DialysisView;
  query?: string; // the schedules' patient search
};

// Sessions | Schedules. The sessions have their own filters under the tabs; the schedules have a search.
export function DialysisTabs({ view, query = "" }: DialysisTabsProps) {
  return (
    <ViewTabs
      label="Sessions and schedules"
      views={[
        { label: "Sessions", href: getSessionsUrl() },
        { label: "Schedules", href: getSchedulesUrl() },
      ]}
      currentHref={view === "sessions" ? getSessionsUrl() : getSchedulesUrl()}
    >
      {view === "schedules" && <SearchForm isInline action="/dialysis" label="Patient name or ID" query={query} keep={{ view }} />}
    </ViewTabs>
  );
}
