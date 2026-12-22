import { unstable_rethrow } from "next/navigation";
import { apiFetch, readApiError, toFormFieldErrors } from "@/lib/api-client";
import type { ContactInquiryInput } from "@/modules/contact-inquiries/types";
import type { ContactField, ContactFieldErrors } from "@/modules/contact-inquiries/validation";

// API field name → form field name, to show the API's validation messages next to the right field.
const FORM_FIELDS: Record<string, ContactField> = {
  full_name: "fullName",
  email: "email",
  phone: "phone",
  message: "message",
};

const NOT_SENT = "Your message wasn't sent. Please try again in a few minutes.";

// Either the message was sent, or the problems to show on the form.
export type ContactSendResult = { sent: true } | { sent: false; errors: ContactFieldErrors; formError: string | null };

// POST /contact-inquiries (backend/docs/api-endpoints.md, section 7). Public: no sign-in needed.
export async function sendContactInquiry(input: ContactInquiryInput): Promise<ContactSendResult> {
  let response: Response;
  try {
    response = await apiFetch("/contact-inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: input.fullName,
        email: input.email,
        phone: input.phone,
        message: input.message,
      }),
    });
  } catch (error) {
    // The landing page has no error screen, so a down API becomes a message on the form.
    unstable_rethrow(error); // but Next.js's own redirects must still go through
    console.error("Contact form: the API could not be reached.", error);
    return { sent: false, errors: {}, formError: NOT_SENT };
  }
  if (response.ok) return { sent: true };

  // 422: the API found a problem the form's own checks missed. Anything else: the API failed.
  const { fieldErrors } = await readApiError(response);
  const errors = toFormFieldErrors(fieldErrors, FORM_FIELDS);
  if (response.status === 422 && Object.keys(errors).length > 0) return { sent: false, errors, formError: null };
  return { sent: false, errors: {}, formError: NOT_SENT };
}
