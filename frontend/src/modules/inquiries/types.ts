export const INQUIRY_STATUSES = ["new", "in_progress", "resolved"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export type Inquiry = {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  message: string;
  status: InquiryStatus;
  handledByName: string | null; // who last changed the status
  createdAt: string; // timestamp
  reply: InquiryReply | null; // null until someone answers
};

export type InquiryReply = { text: string; byName: string; at: string }; // at: timestamp

// What a visitor sends from the home page.
export type InquiryInput = Pick<Inquiry, "fullName" | "email" | "phone" | "message">;
