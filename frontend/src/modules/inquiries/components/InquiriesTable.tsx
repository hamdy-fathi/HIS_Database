import { DataTable, type Column } from "@/components/ui/DataTable";
import { RowLink } from "@/components/ui/RowLink";
import { StatusTag } from "@/components/ui/StatusTag";
import { formatDateTime } from "@/lib/dates";
import { getInquiryUrl, INQUIRY_STATUS_LABELS, INQUIRY_STATUS_TONES } from "@/modules/inquiries/labels";
import type { Inquiry } from "@/modules/inquiries/types";

type InquiriesTableProps = {
  inquiries: Inquiry[];
  emptyState: React.ReactNode;
};

const columns: Column<Inquiry>[] = [
  {
    header: "From",
    className: "md:w-[22%]",
    cell: (inquiry) => (
      <div className="leading-snug">
        <RowLink href={getInquiryUrl(inquiry.id)}>{inquiry.fullName}</RowLink>
        <p className="text-base text-muted">{formatDateTime(inquiry.createdAt)}</p>
        <p className="mt-1 line-clamp-2 text-base md:hidden">{inquiry.message}</p>
      </div>
    ),
  },
  {
    header: "Question",
    className: "hidden md:table-cell",
    cell: (inquiry) => <p className="line-clamp-2 wrap-anywhere">{inquiry.message}</p>,
  },
  {
    header: "Answer",
    className: "hidden w-px whitespace-nowrap lg:table-cell",
    cell: (inquiry) => (inquiry.reply ? `By ${inquiry.reply.byName}` : <span className="text-muted">Not answered</span>),
  },
  {
    header: "Status",
    className: "hidden w-px sm:table-cell",
    cell: (inquiry) => <StatusTag tone={INQUIRY_STATUS_TONES[inquiry.status]}>{INQUIRY_STATUS_LABELS[inquiry.status]}</StatusTag>,
  },
];

// One row per question; a click opens it to read and answer.
export function InquiriesTable({ inquiries, emptyState }: InquiriesTableProps) {
  return <DataTable columns={columns} rows={inquiries} getRowKey={(inquiry) => String(inquiry.id)} emptyState={emptyState} />;
}
