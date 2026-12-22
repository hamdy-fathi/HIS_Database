import type { UserRow } from "@/mocks/tables";

// One sign-in per role, listed on the login page in mock mode. They exist only in the mock
// database: the real API has never heard of them.
export const DEMO_PASSWORD = "demo1234";

export const demoAccounts: { role: UserRow["role"]; userId: number; email: string; label: string; note: string }[] = [
  { role: "admin", userId: 1, email: "admin@his.example", label: "Admin", note: "Everything, with the dashboard and accounts" },
  { role: "doctor", userId: 2, email: "doctor@his.example", label: "Doctor", note: "Dr. Hala Nassar: visits, calendar, dialysis" },
  { role: "staff", userId: 7, email: "staff@his.example", label: "Reception", note: "Bookings, records and inquiries" },
  { role: "patient", userId: 1019, email: "patient@his.example", label: "Patient", note: "Mahmoud Shaker: only his own record" },
];
