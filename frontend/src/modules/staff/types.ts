import type { Sex } from "@/lib/person-validation";

// A staff account in the admin's list.
export type StaffMember = {
  id: number;
  role: "admin" | "staff";
  fullName: string;
  email: string;
  phone: string;
};

// What the admin's add / edit form sends.
export type StaffInput = {
  fullName: string;
  nationalId: string;
  sex: Sex | "";
  dateOfBirth: string;
  phone: string;
  email: string;
  salary: string; // EGP a month, e.g. "12000.00"
};
