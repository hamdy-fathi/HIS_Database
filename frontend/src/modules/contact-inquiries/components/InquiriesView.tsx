import { Desk } from "@/components/illustrations/Desk";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { StatePanel } from "@/components/ui/StatePanel";
import { ViewTabs } from "@/components/ui/ViewTabs";
import { parseId } from "@/lib/form-data";
import { getInquiries, getInquiryCounts } from "@/modules/contact-inquiries/api";
import { InquiriesTable } from "@/modules/contact-inquiries/components/InquiriesTable";
import { getInquiriesUrl, INQUIRY_STATUS_LABELS } from "@/modules/contact-inquiries/labels";
import { INQUIRY_STATUSES, type InquiryStatus } from "@/modules/contact-inquiries/types";

type InquiriesViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?status= &page=
};

const EMPTY_TITLES: Record<InquiryStatus | "all", string> = {
  all: "No inquiries yet",
  new: "No new inquiries",
  in_progress: "Nothing in progress",
  resolved: "Nothing resolved yet",
};

// Questions sent from the home page, newest first: all of them, or one status per tab.
export async function InquiriesView({ searchParams }: InquiriesViewProps) {
  const params = await searchParams;
  const status = INQUIRY_STATUSES.find((name) => name === params.status) ?? "all";
  const [result, counts] = await Promise.all([
    getInquiries({ status: status === "all" ? null : status, page: parseId(params.page) ?? 1 }),
    getInquiryCounts(),
  ]);
  const allCount = INQUIRY_STATUSES.reduce((sum, name) => sum + counts[name], 0);

  return (
    <>
      <PageHeader title="Inquiries" description="Questions sent from the home page." />
      <ViewTabs
        label="Inquiries"
        views={[
          { label: "All", href: getInquiriesUrl("all"), count: allCount },
          ...INQUIRY_STATUSES.map((name) => ({ label: INQUIRY_STATUS_LABELS[name], href: getInquiriesUrl(name), count: counts[name] })),
        ]}
        currentHref={getInquiriesUrl(status)}
      />
      <InquiriesTable
        inquiries={result.inquiries}
        emptyState={
          <StatePanel
            picture={
              <svg viewBox="-220 -310 440 310" aria-hidden="true" className="h-32 w-auto">
                <Desk x={0} y={0} />
              </svg>
            }
            title={EMPTY_TITLES[status]}
            description="Messages from the contact form on the home page appear here."
          />
        }
      />
      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        totalItems={result.totalInquiries}
        firstIndex={result.firstIndex}
        shownCount={result.inquiries.length}
        getHref={(page) => getInquiriesUrl(status, page)}
      />
    </>
  );
}
