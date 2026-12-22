import { keepErrors, readOptionalText, readText } from "@/lib/form-data";
import { validateEmail, validateFullName, validatePhone } from "@/lib/person-validation";
import type { InquiryInput } from "@/modules/inquiries/types";

export type InquiryFieldErrors = Partial<Record<keyof InquiryInput, string>>;

export const MAX_MESSAGE_LENGTH = 2000;

export function readInquiryForm(formData: FormData): { values: InquiryInput; errors: InquiryFieldErrors } {
  const values: InquiryInput = {
    fullName: readText(formData, "fullName"),
    email: readText(formData, "email"),
    phone: readOptionalText(formData, "phone"),
    message: readText(formData, "message"),
  };
  const errors = keepErrors<keyof InquiryInput>({
    fullName: validateFullName(values.fullName),
    email: validateEmail(values.email),
    phone: validatePhone(values.phone, false),
    message:
      values.message.length < 10
        ? "Write your question in a sentence or two."
        : values.message.length > MAX_MESSAGE_LENGTH
          ? "The message must be 2,000 characters or fewer."
          : undefined,
  });
  return { values, errors };
}

export function validateReply(reply: string): string | undefined {
  if (!reply) return "Write the reply before saving it.";
  if (reply.length > MAX_MESSAGE_LENGTH) return "The reply must be 2,000 characters or fewer.";
}
