"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { readText } from "@/lib/form-data";
import { isMockMode } from "@/mocks/mode";
import { requireAccess } from "@/modules/auth/api";
import { isAvailable } from "@/modules/auth/permissions";
import { saveInquiryReply, sendContactInquiry, setInquiryStatus } from "@/modules/contact-inquiries/api";
import { getInquiryUrl } from "@/modules/contact-inquiries/labels";
import type { InquiryStatus } from "@/modules/contact-inquiries/types";
import { readContactForm, validateReply, type ContactFieldErrors } from "@/modules/contact-inquiries/validation";

export type ContactFormState = {
  errors: ContactFieldErrors;
  formError: string | null; // the message wasn't sent at all, e.g. the API is down
  sentTo: string | null; // the email the answer will go to, once the message is saved
};

// The home page's contact form: public on purpose, because visitors have no account, so unlike the
// other actions it doesn't call requireAccess(). The API saves the message as "new" for the desk.
export async function sendContactInquiryAction(_state: ContactFormState, formData: FormData): Promise<ContactFormState> {
  if (!isAvailable("handleInquiries")) notFound();

  const { values, errors } = readContactForm(formData);
  if (Object.keys(errors).length > 0) return { errors, formError: null, sentTo: null };

  const result = await sendContactInquiry(values);
  if (!result.sent) return { errors: result.errors, formError: result.formError, sentTo: null };
  return { errors: {}, formError: null, sentTo: values.email };
}

// Bound to one inquiry and its new status.
export async function setInquiryStatusAction(inquiryId: number, status: InquiryStatus): Promise<void> {
  await requireAccess("handleInquiries");
  await setInquiryStatus(inquiryId, status);
  revalidatePath("/", "layout"); // the dashboard counts them
  redirect(`${getInquiryUrl(inquiryId)}?done=${status}`);
}

export type ReplyState = { error: string | null; reply: string };

// Made-up data only: the API keeps no replies. Bound to one inquiry; nothing is sent to the visitor.
export async function saveReplyAction(inquiryId: number, _state: ReplyState, formData: FormData): Promise<ReplyState> {
  await requireAccess("handleInquiries");
  if (!isMockMode) notFound();

  const reply = readText(formData, "reply");
  const error = validateReply(reply);
  if (error) return { error, reply };

  await saveInquiryReply(inquiryId, reply);
  revalidatePath("/", "layout");
  redirect(`${getInquiryUrl(inquiryId)}?done=replied`);
}
