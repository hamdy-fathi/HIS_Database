"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readText } from "@/lib/form-data";
import { requireAccess } from "@/modules/auth/api";
import { isAvailable } from "@/modules/auth/permissions";
import { saveInquiryReply, sendInquiry, setInquiryStatus } from "@/modules/inquiries/api";
import { getInquiryUrl } from "@/modules/inquiries/labels";
import type { InquiryStatus } from "@/modules/inquiries/types";
import { readInquiryForm, validateReply, type InquiryFieldErrors } from "@/modules/inquiries/validation";

export type ContactState = {
  errors: InquiryFieldErrors;
  sentTo: string | null; // the email the answer will go to, once the message is saved
};

// The home page's contact form: the only action that needs no session.
export async function sendInquiryAction(_state: ContactState, formData: FormData): Promise<ContactState> {
  if (!isAvailable("handleInquiries")) throw new Error("The contact form has no backend endpoint yet");

  const { values, errors } = readInquiryForm(formData);
  if (Object.keys(errors).length > 0) return { errors, sentTo: null };

  await sendInquiry(values);
  return { errors: {}, sentTo: values.email };
}

// Bound to one inquiry and its new status.
export async function setInquiryStatusAction(inquiryId: number, status: InquiryStatus): Promise<void> {
  await requireAccess("handleInquiries");
  await setInquiryStatus(inquiryId, status);
  revalidatePath("/", "layout"); // the dashboard counts them
  redirect(`${getInquiryUrl(inquiryId)}?done=${status}`);
}

export type ReplyState = { error: string | null; reply: string };

// Bound to one inquiry. Saving keeps the reply here; nothing is sent to the visitor.
export async function saveReplyAction(inquiryId: number, _state: ReplyState, formData: FormData): Promise<ReplyState> {
  await requireAccess("handleInquiries");

  const reply = readText(formData, "reply");
  const error = validateReply(reply);
  if (error) return { error, reply };

  await saveInquiryReply(inquiryId, reply);
  revalidatePath("/", "layout");
  redirect(`${getInquiryUrl(inquiryId)}?done=replied`);
}
