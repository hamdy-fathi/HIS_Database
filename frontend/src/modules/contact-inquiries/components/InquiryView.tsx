import { notFound } from "next/navigation";
import { Board } from "@/components/ui/Board";
import { DetailGrid } from "@/components/ui/DetailGrid";
import { FormColumns } from "@/components/ui/FormColumns";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusTag } from "@/components/ui/StatusTag";
import { StatusToast } from "@/components/ui/StatusToast";
import { formatDateTime } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { isMockMode } from "@/mocks/mode";
import { getInquiryById } from "@/modules/contact-inquiries/api";
import { InquiryEmailPanel } from "@/modules/contact-inquiries/components/InquiryEmailPanel";
import { InquiryReply } from "@/modules/contact-inquiries/components/InquiryReply";
import { InquirySteps } from "@/modules/contact-inquiries/components/InquirySteps";
import { getInquiriesUrl, getInquiryUrl, getMailto, INQUIRY_STATUS_LABELS, INQUIRY_STATUS_TONES } from "@/modules/contact-inquiries/labels";

type InquiryViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?done= after an action
};

const DONE_MESSAGES: Record<string, string> = {
  replied: "Reply saved. Send it from your email now.",
  new: "Moved back to new.",
  in_progress: "Moved to in progress.",
  resolved: "Marked resolved.",
};

// One question in full, and the answer beside it.
export async function InquiryView({ params, searchParams }: InquiryViewProps) {
  const [{ id }, { done }] = await Promise.all([params, searchParams]);
  const inquiryId = parseId(id);
  const inquiry = inquiryId ? await getInquiryById(inquiryId) : null;
  if (!inquiry) notFound();

  const message = DONE_MESSAGES[String(done)];
  const linkClasses = "text-ink underline decoration-field-line hover:decoration-ink";

  return (
    <>
      <PageHeader
        backLink={{ href: getInquiriesUrl(inquiry.status), label: "Back to inquiries" }}
        title={inquiry.fullName}
        description={<StatusTag tone={INQUIRY_STATUS_TONES[inquiry.status]}>{INQUIRY_STATUS_LABELS[inquiry.status]}</StatusTag>}
      />
      <FormColumns>
        <Board className="flex flex-col gap-6 sm:p-7">
          <p className="text-xl wrap-anywhere whitespace-pre-line">{inquiry.message}</p>
          <DetailGrid
            isHalfWidth
            className="mt-auto border-t-2 border-field-line pt-5"
            details={[
              { label: "Received", value: formatDateTime(inquiry.createdAt) },
              { label: "Last handled by", value: inquiry.handledByName ?? "Nobody yet" },
              {
                label: "Email",
                value: (
                  <a href={getMailto(inquiry.email)} className={linkClasses}>
                    {inquiry.email}
                  </a>
                ),
              },
              {
                label: "Phone",
                value: inquiry.phone && (
                  <a href={`tel:${inquiry.phone.replace(/\s/g, "")}`} className={linkClasses}>
                    {inquiry.phone}
                  </a>
                ),
              },
            ]}
          />
          <InquirySteps inquiry={inquiry} />
        </Board>
        {/* Only the made-up data keeps replies; on the real API the answer is written in an email. */}
        {isMockMode ? <InquiryReply inquiry={inquiry} /> : <InquiryEmailPanel inquiry={inquiry} />}
      </FormColumns>
      {message && <StatusToast dismissHref={getInquiryUrl(inquiry.id)}>{message}</StatusToast>}
    </>
  );
}
