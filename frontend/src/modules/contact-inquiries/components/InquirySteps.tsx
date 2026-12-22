import { SubmitButton } from "@/components/ui/SubmitButton";
import { setInquiryStatusAction } from "@/modules/contact-inquiries/actions";
import type { Inquiry, InquiryStatus } from "@/modules/contact-inquiries/types";

type InquiryStepsProps = {
  inquiry: Inquiry;
};

const NEXT_STEPS: Record<InquiryStatus, { status: InquiryStatus; label: string }[]> = {
  new: [
    { status: "in_progress", label: "Start working on it" },
    { status: "resolved", label: "Mark resolved" },
  ],
  in_progress: [
    { status: "resolved", label: "Mark resolved" },
    { status: "new", label: "Back to new" },
  ],
  resolved: [{ status: "in_progress", label: "Open again" }],
};

// Where an inquiry can go from its status now. Some need no written reply: a phone call settles them.
export function InquirySteps({ inquiry }: InquiryStepsProps) {
  return (
    <div className="flex flex-wrap gap-3">
      {NEXT_STEPS[inquiry.status].map((step) => (
        <form key={step.status} action={setInquiryStatusAction.bind(null, inquiry.id, step.status)}>
          <SubmitButton size="small" variant="quiet" pendingLabel="Moving…">
            {step.label}
          </SubmitButton>
        </form>
      ))}
    </div>
  );
}
