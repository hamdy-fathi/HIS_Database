import { unstable_rethrow } from "next/navigation";
import { apiFetch, readApiError, toFormFieldErrors } from "@/lib/api-client";
import { findUser, getMockDatabase, getNextId } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import type { ContactInquiryRow } from "@/mocks/tables";
import { getCurrentUser } from "@/modules/auth/api";
import {
  INQUIRY_STATUSES,
  type ContactInquiryInput,
  type InquiriesPage,
  type Inquiry,
  type InquiryStatus,
} from "@/modules/contact-inquiries/types";
import type { ContactField, ContactFieldErrors } from "@/modules/contact-inquiries/validation";

export const INQUIRIES_PER_PAGE = 10;

// The API's inquiry (backend/app/schemas/contact_inquiry.py).
type ContactInquiryRead = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  message: string;
  status: InquiryStatus;
  handled_by_id: number | null;
  handled_by_name: string | null;
  created_at: string;
};

type InquiryPageRead = { items: ContactInquiryRead[]; total: number };

// API field name → form field name, to show the API's validation messages next to the right field.
const FORM_FIELDS: Record<string, ContactField> = {
  full_name: "fullName",
  email: "email",
  phone: "phone",
  message: "message",
};

const NOT_SENT = "Your message wasn't sent. Please try again in a few minutes, or call reception.";

// Either the message was sent, or the problems to show on the form.
export type ContactSendResult = { sent: true } | { sent: false; errors: ContactFieldErrors; formError: string | null };

function toInquiry(inquiry: ContactInquiryRead): Inquiry {
  return {
    id: inquiry.id,
    fullName: inquiry.full_name,
    email: inquiry.email,
    phone: inquiry.phone,
    message: inquiry.message,
    status: inquiry.status,
    handledByName: inquiry.handled_by_name,
    createdAt: inquiry.created_at,
    reply: null, // the API keeps no replies
  };
}

function toMockInquiry(row: ContactInquiryRow): Inquiry {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    message: row.message,
    status: row.status,
    handledByName: row.handled_by_id ? findUser(row.handled_by_id).full_name : null,
    createdAt: row.created_at,
    reply:
      row.reply && row.replied_by_id && row.replied_at
        ? { text: row.reply, byName: findUser(row.replied_by_id).full_name, at: row.replied_at }
        : null,
  };
}

function findMockRow(inquiryId: number): ContactInquiryRow | undefined {
  return getMockDatabase().contact_inquiries.find((row) => row.id === inquiryId);
}

async function failWith(response: Response): Promise<never> {
  throw new Error((await readApiError(response)).message);
}

// status null: every status.
async function fetchInquiryPage(status: InquiryStatus | null, page: number, pageSize: number): Promise<InquiryPageRead> {
  const statusFilter = status ? `status=${status}&` : "";
  const response = await apiFetch(`/contact-inquiries?${statusFilter}page=${page}&page_size=${pageSize}`);
  if (!response.ok) await failWith(response);
  return response.json();
}

function toPage(inquiries: Inquiry[], total: number, page: number): InquiriesPage {
  return {
    inquiries,
    page,
    totalPages: Math.max(1, Math.ceil(total / INQUIRIES_PER_PAGE)),
    totalInquiries: total,
    firstIndex: (page - 1) * INQUIRIES_PER_PAGE + 1,
  };
}

// The public contact form: no sign-in. A down API becomes a message on the form, because the
// landing page has no error screen.
export async function sendContactInquiry(input: ContactInquiryInput): Promise<ContactSendResult> {
  if (isMockMode) {
    const database = getMockDatabase();
    database.contact_inquiries.push({
      id: getNextId(database.contact_inquiries),
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      message: input.message,
      status: "new",
      handled_by_id: null,
      created_at: new Date().toISOString(),
      reply: null,
      replied_by_id: null,
      replied_at: null,
    });
    return { sent: true };
  }
  let response: Response;
  try {
    response = await apiFetch("/contact-inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: input.fullName, email: input.email, phone: input.phone, message: input.message }),
    });
  } catch (error) {
    unstable_rethrow(error); // Next.js's own redirects must still go through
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

// One page, newest first: of one status, or of all (null). A page after the last one is moved to the last page.
export async function getInquiries({ status, page }: { status: InquiryStatus | null; page: number }): Promise<InquiriesPage> {
  if (isMockMode) {
    const matching = getMockDatabase()
      .contact_inquiries.filter((row) => !status || row.status === status)
      .sort((first, second) => second.id - first.id);
    const validPage = Math.min(page, Math.max(1, Math.ceil(matching.length / INQUIRIES_PER_PAGE)));
    const start = (validPage - 1) * INQUIRIES_PER_PAGE;
    return toPage(matching.slice(start, start + INQUIRIES_PER_PAGE).map(toMockInquiry), matching.length, validPage);
  }
  let result = await fetchInquiryPage(status, page, INQUIRIES_PER_PAGE);
  const validPage = Math.min(page, Math.max(1, Math.ceil(result.total / INQUIRIES_PER_PAGE)));
  if (validPage !== page) result = await fetchInquiryPage(status, validPage, INQUIRIES_PER_PAGE);
  return toPage(result.items.map(toInquiry), result.total, validPage);
}

// How many there are of each status, for the tabs. The API counts them: a page of one is enough.
export async function getInquiryCounts(): Promise<Record<InquiryStatus, number>> {
  const counts = await Promise.all(
    INQUIRY_STATUSES.map(async (status) => {
      if (isMockMode) return getMockDatabase().contact_inquiries.filter((row) => row.status === status).length;
      return (await fetchInquiryPage(status, 1, 1)).total;
    }),
  );
  return Object.fromEntries(INQUIRY_STATUSES.map((status, index) => [status, counts[index]])) as Record<InquiryStatus, number>;
}

export async function getInquiryById(inquiryId: number): Promise<Inquiry | null> {
  if (isMockMode) {
    const row = findMockRow(inquiryId);
    return row ? toMockInquiry(row) : null;
  }
  const response = await apiFetch(`/contact-inquiries/${inquiryId}`);
  if (response.status === 404) return null;
  if (!response.ok) await failWith(response);
  return toInquiry(await response.json());
}

// The API records who changed it from the sign-in, never from the request.
export async function setInquiryStatus(inquiryId: number, status: InquiryStatus): Promise<void> {
  if (isMockMode) {
    const row = findMockRow(inquiryId);
    if (!row) throw new Error(`No inquiry ${inquiryId}`);
    row.status = status;
    row.handled_by_id = (await getCurrentUser())?.id ?? null;
    return;
  }
  const response = await apiFetch(`/contact-inquiries/${inquiryId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) await failWith(response);
}

// Made-up data only: the API has no replies (see InquiryView). Keeps the answer with the question;
// a new inquiry becomes one in progress.
export async function saveInquiryReply(inquiryId: number, reply: string): Promise<void> {
  const row = findMockRow(inquiryId);
  if (!row) throw new Error(`No inquiry ${inquiryId}`);
  const userId = (await getCurrentUser())?.id ?? null;
  Object.assign(row, {
    reply,
    replied_by_id: userId,
    replied_at: new Date().toISOString(),
    handled_by_id: userId,
    status: row.status === "new" ? "in_progress" : row.status,
  } satisfies Partial<ContactInquiryRow>);
}
