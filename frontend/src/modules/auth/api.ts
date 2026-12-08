import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import {
  ACCESS_COOKIE,
  apiFetch,
  AUTH_COOKIE_OPTIONS,
  readApiError,
  readAuthCookies,
  REFRESH_COOKIE,
} from "@/lib/api-client";
import type { Staff, StaffRole } from "@/modules/auth/types";

// The API's user object (POST /auth/login, GET /auth/me).
type UserRead = { id: number; role: StaffRole; full_name: string; email: string };

function toStaff(user: UserRead): Staff {
  return { id: user.id, role: user.role, fullName: user.full_name, email: user.email };
}

// Checks the credentials and, if they match, starts a session. Returns null on wrong credentials.
export async function logIn(email: string, password: string): Promise<Staff | null> {
  const response = await apiFetch("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (response.status === 401 || response.status === 422) return null;
  if (!response.ok) throw new Error((await readApiError(response)).message);

  const cookieStore = await cookies();
  for (const cookie of readAuthCookies(response)) {
    cookieStore.set(cookie.name, cookie.value, { ...AUTH_COOKIE_OPTIONS, maxAge: cookie.maxAge });
  }
  return toStaff(await response.json());
}

// Ends the session on the API and removes the cookies from the browser.
export async function logOut(): Promise<void> {
  await apiFetch("/auth/logout", { method: "POST" });
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

// cache(): one GET /auth/me per page render, however many components ask.
export const getCurrentStaff = cache(async (): Promise<Staff | null> => {
  const cookieStore = await cookies();
  if (!cookieStore.has(ACCESS_COOKIE)) return null;

  const response = await apiFetch("/auth/me");
  if (!response.ok) return null;
  return toStaff(await response.json());
});

// Call at the top of every protected page and Server Action.
export async function requireStaff(): Promise<Staff> {
  const staff = await getCurrentStaff();
  if (!staff) redirect("/login");
  return staff;
}
