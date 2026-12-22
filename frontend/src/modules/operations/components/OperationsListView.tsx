import Link from "next/link";
import { Doors } from "@/components/illustrations/Doors";
import { getButtonClasses } from "@/components/ui/Button";
import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchForm } from "@/components/ui/SearchForm";
import { StatePanel } from "@/components/ui/StatePanel";
import { ViewTabs } from "@/components/ui/ViewTabs";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getOperations } from "@/modules/operations/api";
import { OperationsTable } from "@/modules/operations/components/OperationsTable";
import { getOperationsUrl } from "@/modules/operations/urls";
import { parseQuery } from "@/modules/patients/list-url";

type OperationsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?view=past &q=
};

export async function OperationsListView({ searchParams }: OperationsListViewProps) {
  const params = await searchParams;
  const view = params.view === "past" ? "past" : "planned";
  const query = parseQuery(params.q);
  const [user, planned, past] = await Promise.all([
    getCurrentUser(),
    getOperations("planned", query),
    getOperations("past", query),
  ]);

  return (
    <>
      <PageHeader
        title="Operations"
        actions={
          can(user, "editOperations") && (
            <Link href="/operations/new" className={getButtonClasses()}>
              Add operation
            </Link>
          )
        }
      />
      <ViewTabs
        label="Operations"
        views={[
          { label: "Planned", href: getOperationsUrl("planned", query), count: planned.length },
          { label: "Past", href: getOperationsUrl("past", query), count: past.length },
        ]}
        currentHref={getOperationsUrl(view, query)}
      >
        <SearchForm isInline action="/operations" label="Patient or operation" query={query} keep={view === "past" ? { view } : {}} />
      </ViewTabs>
      <OperationsTable
        operations={view === "past" ? past : planned}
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
              title={view === "past" ? "No past operations" : "No operations planned"}
              description="Add an operation with its team, and it appears here and in the patient's history."
            />
          )
        }
      />
    </>
  );
}
