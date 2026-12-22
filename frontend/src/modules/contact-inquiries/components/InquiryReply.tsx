"use client"; // switches between the saved reply and the form that writes it

import { useActionState, useState } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Notice } from "@/components/ui/Notice";
import { Textarea } from "@/components/ui/Textarea";
import { formatDateTime } from "@/lib/dates";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { saveReplyAction } from "@/modules/contact-inquiries/actions";
import { getReplyMailto } from "@/modules/contact-inquiries/labels";
import type { Inquiry } from "@/modules/contact-inquiries/types";
import { MESSAGE_MAX_LENGTH } from "@/modules/contact-inquiries/validation";

type InquiryReplyProps = {
  inquiry: Inquiry;
};

// The answer to an inquiry: written and saved here, then sent from the person's own email, because
// HIS has no mail server. It says so, so nobody thinks the visitor already has it.
export function InquiryReply({ inquiry }: InquiryReplyProps) {
  const { reply } = inquiry;
  const [state, formAction, isPending] = useActionState(saveReplyAction.bind(null, inquiry.id), {
    error: null,
    reply: reply?.text ?? "",
  });
  // The reply being changed. Saving makes a new one, which closes the form again.
  const [editedReplyAt, setEditedReplyAt] = useState<string | null>(null);
  const isWriting = !reply || editedReplyAt === reply.at;

  if (!isWriting) {
    return (
      <section aria-labelledby="reply-title" className="flex flex-col gap-4">
        <h2 id="reply-title" className="font-display text-3xl font-bold">
          Reply
        </h2>
        <blockquote className="flex-1 rounded-[4px] bg-zebra px-5 py-4 text-xl wrap-anywhere whitespace-pre-line">{reply.text}</blockquote>
        <p className="text-muted">
          Written by <span className="font-semibold text-ink">{reply.byName}</span>, {formatDateTime(reply.at)}
        </p>
        <Notice icon="mail">
          HIS does not send email. Open the reply in your own email program and send it to {inquiry.email} from there.
          {inquiry.status !== "resolved" && " Then mark the inquiry resolved."}
        </Notice>
        <div className="flex flex-wrap gap-3">
          <a href={getReplyMailto(inquiry)} className={getButtonClasses()}>
            Open in email
          </a>
          <Button variant="quiet" onClick={() => setEditedReplyAt(reply.at)}>
            Edit reply
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form
      action={formAction}
      onSubmit={submitWithoutReset(formAction)}
      noValidate
      aria-labelledby="reply-title"
      className="flex flex-col gap-4"
    >
      <h2 id="reply-title" className="font-display text-3xl font-bold">
        {reply ? "Edit the reply" : "Write a reply"}
      </h2>
      <FormField
        name="reply"
        label="Reply"
        hint="Saved with this inquiry under your name. HIS does not send email: the next step opens it in yours."
        error={state.error ?? undefined}
        className="flex-1"
      >
        <Textarea name="reply" defaultValue={state.reply} required maxLength={MESSAGE_MAX_LENGTH} rows={7} className="flex-1" />
      </FormField>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save reply"}
        </Button>
        {reply && (
          <Button variant="quiet" onClick={() => setEditedReplyAt(null)}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
