"use client"; // needs useActionState to show the problems, and the thank-you once the message is sent

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorMessage } from "@/components/ui/ErrorMessage";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { sendContactInquiryAction, type ContactFormState } from "@/modules/contact-inquiries/actions";
import { EMPTY_CONTACT_INQUIRY } from "@/modules/contact-inquiries/types";
import { MESSAGE_MAX_LENGTH, MESSAGE_MIN_LENGTH } from "@/modules/contact-inquiries/validation";

const initialState: ContactFormState = { values: EMPTY_CONTACT_INQUIRY, errors: {}, formError: null, sentBy: null };

// The public contact form on the landing page: visitors write to the front desk without signing in.
// After an action React resets the form to its defaultValues, so they come from `state`: a problem
// keeps what the visitor typed, and a sent message empties the form. noValidate: the server's
// messages are shown under each field instead of the browser's bubbles.
export function ContactForm() {
  const [state, formAction, isPending] = useActionState(sendContactInquiryAction, initialState);

  return (
    <form action={formAction} noValidate aria-busy={isPending} className="flex flex-col gap-6">
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <FormField name="fullName" label="Your name" error={state.errors.fullName} className="sm:col-span-2">
          <Input name="fullName" defaultValue={state.values.fullName} autoComplete="name" maxLength={150} required />
        </FormField>
        <FormField name="email" label="Email" hint="The desk replies here." error={state.errors.email}>
          <Input name="email" type="email" defaultValue={state.values.email} autoComplete="email" maxLength={254} required />
        </FormField>
        <FormField name="phone" label="Phone" optional hint="If you'd like a call back." error={state.errors.phone}>
          <Input name="phone" type="tel" defaultValue={state.values.phone ?? ""} autoComplete="tel" />
        </FormField>
        <FormField
          name="message"
          label="Your message"
          hint={`At least ${MESSAGE_MIN_LENGTH} characters.`}
          error={state.errors.message}
          className="sm:col-span-2"
        >
          <Textarea name="message" rows={6} defaultValue={state.values.message} maxLength={MESSAGE_MAX_LENGTH} required />
        </FormField>
      </div>

      {/* Next to the button, where the visitor is looking after they click it. */}
      {state.formError && <ErrorMessage boxed>{state.formError}</ErrorMessage>}
      {state.sentBy && (
        <p role="status" className="animate-rise rounded-[4px] bg-highlight px-4 py-3 font-semibold text-ink">
          Thank you, {state.sentBy}. Your message is at the front desk.
        </p>
      )}

      <Button type="submit" size="large" disabled={isPending} className="max-sm:w-full sm:self-start">
        {isPending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
