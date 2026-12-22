import { collectFieldErrors, readText } from "@/lib/form-data";
import { validatePhone } from "@/lib/phone";
import type { ContactInquiryInput } from "@/modules/contact-inquiries/types";

export type ContactField = keyof ContactInquiryInput;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

// The same rules as the API (backend/docs/api-endpoints.md, "Contact form"), checked here first
// so visitors get friendly messages. The API checks again.
export const MESSAGE_MIN_LENGTH = 10;
export const MESSAGE_MAX_LENGTH = 2000;
const EMAIL_MAX_LENGTH = 254;
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/; // text@text.text, no spaces

function validateFullName(fullName: string): string | undefined {
  if (fullName.length < 2) return "Enter your full name (at least 2 characters).";
  if (fullName.length > 150) return "Your name must be 150 characters or fewer.";
}

function validateEmail(email: string): string | undefined {
  if (!email) return "Enter your email address, so the desk can reply.";
  if (!EMAIL_PATTERN.test(email) || email.length > EMAIL_MAX_LENGTH) {
    return "Enter a valid email address, like name@example.com.";
  }
}

function validateMessage(message: string): string | undefined {
  if (message.length < MESSAGE_MIN_LENGTH) return `Write your message (at least ${MESSAGE_MIN_LENGTH} characters).`;
  if (message.length > MESSAGE_MAX_LENGTH) return `Your message must be ${MESSAGE_MAX_LENGTH} characters or fewer.`;
}

// Reads the contact form and checks every field. An empty phone becomes null, as the API expects.
export function readContactForm(formData: FormData): { values: ContactInquiryInput; errors: ContactFieldErrors } {
  const values: ContactInquiryInput = {
    fullName: readText(formData, "fullName"),
    email: readText(formData, "email"),
    phone: readText(formData, "phone") || null,
    message: readText(formData, "message"),
  };

  const errors = collectFieldErrors<ContactField>({
    fullName: validateFullName(values.fullName),
    email: validateEmail(values.email),
    phone: validatePhone(values.phone, false),
    message: validateMessage(values.message),
  });
  return { values, errors };
}
