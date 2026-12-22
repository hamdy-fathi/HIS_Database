import { getButtonClasses } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/lib/cn";
import { getReplyMailto } from "@/modules/contact-inquiries/labels";
import type { Inquiry } from "@/modules/contact-inquiries/types";

type InquiryEmailPanelProps = {
  inquiry: Inquiry;
};

// How to answer on the real API, which keeps no replies: from the person's own email, or by phone,
// then the inquiry is moved along (InquirySteps).
export function InquiryEmailPanel({ inquiry }: InquiryEmailPanelProps) {
  return (
    <section aria-labelledby="answer-title" className="flex flex-col gap-4">
      <h2 id="answer-title" className="font-display text-3xl font-bold">
        Answer
      </h2>
      <p className="text-xl">
        Write to <span className="font-semibold wrap-anywhere">{inquiry.email}</span>
        {inquiry.phone ? <>, or call {inquiry.phone}.</> : "."}
      </p>
      <Notice icon="mail">
        HIS does not send email. The button opens a reply in your own email program, already addressed.
        {inquiry.status !== "resolved" && " Once they have their answer, mark the inquiry resolved."}
      </Notice>
      <a href={getReplyMailto(inquiry)} className={cn(getButtonClasses({ size: "large" }), "self-start")}>
        Reply by email
      </a>
    </section>
  );
}
