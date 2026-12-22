import { Desk } from "@/components/illustrations/Desk";
import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchForm } from "@/components/ui/SearchForm";
import { StatePanel } from "@/components/ui/StatePanel";
import { ViewTabs } from "@/components/ui/ViewTabs";
import { getInquiries } from "@/modules/inquiries/api";
import { InquiriesTable } from "@/modules/inquiries/components/InquiriesTable";
import { getInquiriesUrl, INQUIRY_STATUS_LABELS } from "@/modules/inquiries/labels";
import { INQUIRY_STATUSES, type InquiryStatus } from "@/modules/inquiries/types";
import { parseQuery } from "@/modules/patients/list-url";

type InquiriesViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?status= &q=
};

const EMPTY_TITLES: Record<InquiryStatus, string> = {
  new: "No new inquiries",
  in_progress: "Nothing in progress",
  resolved: "Nothing resolved yet",
};

// Questions sent from the home page: the new ones first, because someone is waiting.
export async function InquiriesView({ searchParams }: InquiriesViewProps) {
  const params = await searchParams;
  const status = INQUIRY_STATUSES.find((name) => name === params.status) ?? "new";
  const query = parseQuery(params.q);
  const inquiries = await getInquiries(query);

  return (
    <>
      <PageHeader title="Inquiries" description="Questions sent from the home page." />
      <ViewTabs
        label="Inquiries"
        views={INQUIRY_STATUSES.map((name) => ({
          label: INQUIRY_STATUS_LABELS[name],
          href: getInquiriesUrl(name, query),
          count: inquiries.filter((inquiry) => inquiry.status === name).length,
        }))}
        currentHref={getInquiriesUrl(status, query)}
      >
        <SearchForm isInline action="/inquiries" label="Name, email or question" query={query} keep={status === "new" ? {} : { status }} />
      </ViewTabs>
      <InquiriesTable
        inquiries={inquiries.filter((inquiry) => inquiry.status === status)}
        emptyState={
          query ? (
            <NoResultsPanel
              query={query}
              hint="Look at the numbers on the other tabs, or try one word of the question."
              showAllHref={getInquiriesUrl(status)}
            />
          ) : (
            <StatePanel
              picture={
                <svg viewBox="-220 -310 440 310" aria-hidden="true" className="h-32 w-auto">
                  <Desk x={0} y={0} />
                </svg>
              }
              title={EMPTY_TITLES[status]}
              description="Messages from the contact form on the home page appear here."
            />
          )
        }
      />
    </>
  );
}
