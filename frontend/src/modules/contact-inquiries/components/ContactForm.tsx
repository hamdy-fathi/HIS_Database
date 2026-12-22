"use client"; // shows problems next to the fields, then that the message was sent

import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormErrorSummary } from "@/components/ui/FormErrorSummary";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { submitWithoutReset } from "@/lib/submit-without-reset";
import { sendContactInquiryAction, type ContactFormState } from "@/modules/contact-inquiries/actions";
import { MESSAGE_MAX_LENGTH } from "@/modules/contact-inquiries/validation";

const fieldLabels = { fullName: "Your name", email: "Email", phone: "Phone", message: "Your question" };
const initialState: ContactFormState = { errors: {}, formError: null, sentTo: null };

// The public contact form on the landing page: visitors write to reception without signing in.
// noValidate: the server's messages show under each field instead of the browser's bubbles.
export function ContactForm() {
  const [{ errors, formError, sentTo }, formAction, isPending] = useActionState(sendContactInquiryAction, initialState);
  const sentRef = useRef<HTMLDivElement>(null);

  // The button that had the focus is gone, so the focus moves to what replaced the form.
  useEffect(() => {
    if (sentTo) sentRef.current?.focus();
  }, [sentTo]);

  if (sentTo) {
    return (
      <div ref={sentRef} tabIndex={-1} role="status" className="animate-rise focus:outline-none">
        <p className="font-display text-4xl font-bold">Message sent</p>
        <p className="mt-3 max-w-[45ch] wrap-anywhere">Reception will answer to {sentTo}. If it is urgent, please call instead.</p>
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} noValidate className="flex flex-col gap-5">
      <FormErrorSummary errors={errors} labels={fieldLabels} purpose="to send your message" />
      <FormField name="fullName" label={fieldLabels.fullName} error={errors.fullName}>
        <Input name="fullName" required maxLength={150} autoComplete="name" />
      </FormField>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <FormField name="email" label={fieldLabels.email} error={errors.email}>
          <Input name="email" type="email" required maxLength={254} autoComplete="email" />
        </FormField>
        <FormField name="phone" label={fieldLabels.phone} optional error={errors.phone}>
          <Input name="phone" type="tel" autoComplete="tel" />
        </FormField>
      </div>
      <FormField
        name="message"
        label={fieldLabels.message}
        hint="Please leave out medical details. A doctor will ask for them at your visit."
        error={errors.message}
      >
        <Textarea name="message" required maxLength={MESSAGE_MAX_LENGTH} />
      </FormField>
      {/* Next to the button, where the visitor is looking after they click it. */}
      {formError && <ErrorMessage boxed>{formError}</ErrorMessage>}
      <Button type="submit" size="large" disabled={isPending} className="self-start">
        {isPending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
