import type { StatusTone } from "@/components/ui/StatusTag";
import { DEPARTMENT_NAME } from "@/config/app";
import type { Inquiry, InquiryStatus } from "@/modules/inquiries/types";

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

// The list opens on the new ones; the others are one tab away: /inquiries?status=resolved&q=lift
export function getInquiriesUrl(status: InquiryStatus = "new", query = ""): string {
  const params = new URLSearchParams();
  if (status !== "new") params.set("status", status);
  if (query) params.set("q", query);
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

// Opens the reply in the person's own email program, already addressed. HIS sends no email itself.
export function getReplyMailto({ email, reply }: Pick<Inquiry, "email" | "reply">): string {
  const subject = `subject=${encodeURIComponent(`Your question to the ${DEPARTMENT_NAME}`)}`;
  const withText = `${getMailto(email)}?${subject}&body=${encodeURIComponent(reply?.text ?? "")}`;
  return withText.length <= LONGEST_MAILTO ? withText : `${getMailto(email)}?${subject}`;
}
