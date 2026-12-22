// What a visitor writes in the contact form. phone is null when it is left empty.
export type ContactInquiryInput = {
  fullName: string;
  email: string;
  phone: string | null;
  message: string;
};

// The empty form: what it shows first, and again after a message is sent.
export const EMPTY_CONTACT_INQUIRY: ContactInquiryInput = { fullName: "", email: "", phone: null, message: "" };
