import { keepErrors, readOptionalText, readText } from "@/lib/form-data";
import { validateEmail, validateFullName, validatePhone } from "@/lib/person-validation";
import type { ContactInquiryInput } from "@/modules/contact-inquiries/types";

export type ContactField = keyof ContactInquiryInput;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

// The same rules as the API (backend/app/schemas/contact_inquiry.py), checked here first so
// visitors get friendly messages. The API checks again.
export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 2000;

function validateMessage(message: string): string | undefined {
  if (message.length < MESSAGE_MIN_LENGTH) return `Write your question in a sentence or two (at least ${MESSAGE_MIN_LENGTH} characters).`;
  if (message.length > MESSAGE_MAX_LENGTH) return "The message must be 2,000 characters or fewer.";
}

// Reads the contact form and checks every field. An empty phone becomes null, as the API expects.
export function readContactForm(formData: FormData): { values: ContactInquiryInput; errors: ContactFieldErrors } {
  const values: ContactInquiryInput = {
    fullName: readText(formData, "fullName"),
    email: readText(formData, "email").toLowerCase(),
    phone: readOptionalText(formData, "phone"),
    message: readText(formData, "message"),
  };
  const errors = keepErrors<ContactField>({
    fullName: validateFullName(values.fullName),
    email: validateEmail(values.email),
    phone: validatePhone(values.phone, false),
    message: validateMessage(values.message),
  });
  return { values, errors };
}

// Made-up data only: the API keeps no replies.
export function validateReply(reply: string): string | undefined {
  if (!reply) return "Write the reply before saving it.";
  if (reply.length > MESSAGE_MAX_LENGTH) return "The reply must be 2,000 characters or fewer.";
}
