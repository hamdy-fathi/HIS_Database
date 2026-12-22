export const INQUIRY_STATUSES = ["new", "in_progress", "resolved"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

// A message sent from the home page's contact form (GET /contact-inquiries).
export type Inquiry = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  message: string;
  status: InquiryStatus;
  handledByName: string | null; // who last changed the status; null while it is new
  createdAt: string; // timestamp
  reply: InquiryReply | null; // made-up data only: the API keeps no replies, so it is always null there
};

export type InquiryReply = { text: string; byName: string; at: string }; // at: timestamp

// One page of one status's inquiries, newest first.
export type InquiriesPage = {
  inquiries: Inquiry[];
  page: number;
  totalPages: number;
  totalInquiries: number;
  firstIndex: number; // 1-based position of the first one on this page
};

// What a visitor writes in the contact form. phone is null when it is left empty.
export type ContactInquiryInput = Pick<Inquiry, "fullName" | "email" | "phone" | "message">;
