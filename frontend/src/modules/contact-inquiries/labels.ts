import type { StatusTone } from "@/components/ui/StatusTag";
import { DEPARTMENT_NAME } from "@/config/app";
import type { Inquiry, InquiryStatus } from "@/modules/contact-inquiries/types";

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "New",
  in_progress: "In progress",
  resolved: "Resolved",
};

export const INQUIRY_STATUS_TONES: Record<InquiryStatus, StatusTone> = {
  new: "attention",
  in_progress: "waiting",
  resolved: "done",
};

// The list opens on every inquiry; a tab shows one status: /inquiries?status=resolved&page=2
export function getInquiriesUrl(status: InquiryStatus | "all" = "all", page = 1): string {
  const params = new URLSearchParams();
  if (status !== "all") params.set("status", status);
  if (page > 1) params.set("page", String(page));
  const queryString = params.toString();
  return queryString ? `/inquiries?${queryString}` : "/inquiries";
}

export function getInquiryUrl(inquiryId: number): string {
  return `/inquiries/${inquiryId}`;
}

// The address came from a public form, so it is encoded: a "?bcc=" in it must not become a header.
export function getMailto(email: string): string {
  return `mailto:${encodeURIComponent(email).replace("%40", "@")}`;
}

const LONGEST_MAILTO = 2000; // Windows cuts off longer links, so the text is left out of those

// Opens a reply in the person's own email program, already addressed (with the saved text, in mock
// mode). HIS sends no email itself.
export function getReplyMailto({ email, reply }: Pick<Inquiry, "email" | "reply">): string {
  const subject = `subject=${encodeURIComponent(`Your question to the ${DEPARTMENT_NAME}`)}`;
  const withText = `${getMailto(email)}?${subject}&body=${encodeURIComponent(reply?.text ?? "")}`;
  return withText.length <= LONGEST_MAILTO ? withText : `${getMailto(email)}?${subject}`;
}
