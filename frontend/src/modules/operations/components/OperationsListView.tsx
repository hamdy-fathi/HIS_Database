import Link from "next/link";
import { Doors } from "@/components/illustrations/Doors";
import { getButtonClasses } from "@/components/ui/Button";
import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchForm } from "@/components/ui/SearchForm";
import { StatePanel } from "@/components/ui/StatePanel";
import { ViewTabs } from "@/components/ui/ViewTabs";
import { isMockMode } from "@/mocks/mode";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getOperations } from "@/modules/operations/api";
import { OperationsTable } from "@/modules/operations/components/OperationsTable";
import { getOperationsUrl, type OperationsViewName } from "@/modules/operations/urls";
import { parseQuery } from "@/modules/patients/list-url";

type OperationsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?view=planned|past &q=
};

const VIEW_LABELS: Record<OperationsViewName, string> = { all: "All", planned: "Planned", past: "Past" };
const EMPTY_TITLES: Record<OperationsViewName, string> = {
  all: "No operations yet",
  planned: "No operations planned",
  past: "No past operations",
};

// Every operation, the latest first; the tabs narrow it to the planned (soonest first) or the past ones.
export async function OperationsListView({ searchParams }: OperationsListViewProps) {
  const params = await searchParams;
  const view = params.view === "planned" || params.view === "past" ? params.view : "all";
  const query = parseQuery(params.q);
  const [user, all] = await Promise.all([getCurrentUser(), getOperations(query)]);
  const lists: Record<OperationsViewName, typeof all> = {
    all,
    planned: all.filter((operation) => operation.status === "scheduled").reverse(),
    past: all.filter((operation) => operation.status !== "scheduled"),
  };

  return (
    <>
      <PageHeader
        title="Operations"
        actions={
          can(user, "planOperations") && (
            <Link href="/operations/new" className={getButtonClasses()}>
              Add operation
            </Link>
          )
        }
      />
      <ViewTabs
        label="Operations"
        views={(["all", "planned", "past"] as const).map((name) => ({
          label: VIEW_LABELS[name],
          href: getOperationsUrl(name, query),
          count: lists[name].length,
        }))}
        currentHref={getOperationsUrl(view, query)}
      >
        <SearchForm isInline action="/operations" label="Patient or operation" query={query} keep={view === "all" ? {} : { view }} />
      </ViewTabs>
      <OperationsTable
        operations={lists[view]}
        emptyState={
          query ? (
            <NoResultsPanel
              query={query}
              hint="Look at the number on the other tab, check the spelling, or type the exact patient ID."
              showAllHref={getOperationsUrl(view)}
            />
          ) : (
            <StatePanel
              picture={
                <svg viewBox="0 0 250 230" aria-hidden="true" className="h-28 w-auto">
                  <Doors x={125} floor={226} width={150} height={200} />
                </svg>
              }
              title={EMPTY_TITLES[view]}
              description={
                isMockMode
                  ? "Add an operation with its team, and it appears here and in the patient's history."
                  : "An operation is booked from a doctor's decision, then it appears here and in the patient's history."
              }
            />
          )
        }
      />
    </>
  );
}
