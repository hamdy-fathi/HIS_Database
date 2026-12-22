"use server";

import { sendContactInquiry } from "@/modules/contact-inquiries/api";
import { EMPTY_CONTACT_INQUIRY, type ContactInquiryInput } from "@/modules/contact-inquiries/types";
import { readContactForm, type ContactFieldErrors } from "@/modules/contact-inquiries/validation";

export type ContactFormState = {
  values: ContactInquiryInput; // what the form shows: what was typed after a problem, empty after sending
  errors: ContactFieldErrors;
  formError: string | null; // the message wasn't sent at all, e.g. the API is down
  sentBy: string | null; // the sender's name once the message is sent, for the thank-you
};

// Public on purpose: visitors have no account, so unlike the patient actions this one doesn't
// call requireStaff(). The API saves the message as "new" for the front desk.
export async function sendContactInquiryAction(
  _state: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const { values, errors } = readContactForm(formData);
  if (Object.keys(errors).length > 0) return { values, errors, formError: null, sentBy: null };

  const result = await sendContactInquiry(values);
  if (!result.sent) return { values, errors: result.errors, formError: result.formError, sentBy: null };

  return { values: EMPTY_CONTACT_INQUIRY, errors: {}, formError: null, sentBy: values.fullName };
}
