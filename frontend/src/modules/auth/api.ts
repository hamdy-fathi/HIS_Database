import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { mockSessions, mockStaffAccounts } from "@/modules/auth/mock-data";
import type { Staff } from "@/modules/auth/types";

const SESSION_COOKIE = "his_session";

function findStaffById(staffId: number): Staff | null {
  const account = mockStaffAccounts.find((staff) => staff.id === staffId);
  if (!account) return null;
  return { id: account.id, fullName: account.fullName, email: account.email };
}

// Checks the credentials and, if they match, starts a session. Returns null on wrong credentials.
export async function logIn(email: string, password: string): Promise<Staff | null> {
  const account = mockStaffAccounts.find(
    (staff) => staff.email === email.trim().toLowerCase() && staff.password === password,
  );
  if (!account) return null;

  const token = crypto.randomUUID();
  mockSessions.set(token, account.id);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true, // not readable by page scripts
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });

  return findStaffById(account.id);
}

// Ends the session on the server and removes the cookie from the browser.
export async function logOut(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) mockSessions.delete(token);
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentStaff(): Promise<Staff | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const staffId = mockSessions.get(token);
  if (staffId === undefined) return null;

  return findStaffById(staffId);
}

// Call at the top of every protected page and Server Action.
export async function requireStaff(): Promise<Staff> {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/login");
  return staff;
}
