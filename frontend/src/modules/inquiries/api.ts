import { matchesWords } from "@/lib/search";
import { findUser, getMockDatabase, getNextId } from "@/mocks/database";
import type { ContactInquiryRow } from "@/mocks/tables";
import { getCurrentUser } from "@/modules/auth/api";
import type { Inquiry, InquiryInput, InquiryStatus } from "@/modules/inquiries/types";

function toInquiry(row: ContactInquiryRow): Inquiry {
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

function findRow(inquiryId: number): ContactInquiryRow {
  const row = getMockDatabase().contact_inquiries.find((candidate) => candidate.id === inquiryId);
  if (!row) throw new Error(`No inquiry ${inquiryId}`);
  return row;
}

// New ones oldest first, because they have waited longest; the others newest first. query: words in
// the visitor's name, email or message. Phase 2: GET /inquiries?q=.
export async function getInquiries(query = ""): Promise<Inquiry[]> {
  return getMockDatabase()
    .contact_inquiries.filter((row) => matchesWords(`${row.full_name} ${row.email} ${row.message}`, query))
    .map(toInquiry)
    .sort((first, second) =>
      first.status === "new" && second.status === "new"
        ? first.createdAt.localeCompare(second.createdAt)
        : second.createdAt.localeCompare(first.createdAt),
    );
}

// Phase 2: GET /inquiries/{id}.
export async function getInquiryById(inquiryId: number): Promise<Inquiry | null> {
  const row = getMockDatabase().contact_inquiries.find((candidate) => candidate.id === inquiryId);
  return row ? toInquiry(row) : null;
}

// Open to visitors, so it needs no session. Phase 2: POST /inquiries.
export async function sendInquiry(input: InquiryInput): Promise<void> {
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
}

// Phase 2: PUT /inquiries/{id}/status.
export async function setInquiryStatus(inquiryId: number, status: InquiryStatus): Promise<void> {
  const row = findRow(inquiryId);
  row.status = status;
  row.handled_by_id = (await getCurrentUser())?.id ?? null;
}

// Keeps the answer with the question. A new inquiry becomes one in progress: the answer is written,
// but the visitor does not have it until someone sends it. Needs three new columns in
// contact_inquiries: reply, replied_by_id, replied_at. Phase 2: PUT /inquiries/{id}/reply.
export async function saveInquiryReply(inquiryId: number, reply: string): Promise<void> {
  const row = findRow(inquiryId);
  const userId = (await getCurrentUser())?.id ?? null;
  Object.assign(row, {
    reply,
    replied_by_id: userId,
    replied_at: new Date().toISOString(),
    handled_by_id: userId,
    status: row.status === "new" ? "in_progress" : row.status,
  } satisfies Partial<ContactInquiryRow>);
}
