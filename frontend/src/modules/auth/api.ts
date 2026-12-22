import { cookies } from "next/headers";
import { forbidden, notFound, redirect } from "next/navigation";
import { cache } from "react";
import {
  ACCESS_COOKIE,
  apiFetch,
  AUTH_COOKIE_OPTIONS,
  readApiError,
  readAuthCookies,
  REFRESH_COOKIE,
} from "@/lib/api-client";
import { getMockUser, logInMockUser, logOutMockUser } from "@/mocks/auth";
import { getMockDatabase, getNextId } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import { isAllowed, isAvailable, type Permission } from "@/modules/auth/permissions";
import type { User, UserRole } from "@/modules/auth/types";
import type { LoginFieldErrors, RegistrationErrors } from "@/modules/auth/validation";
import type { PatientInput } from "@/modules/patients/types";

// The API's user object (POST /auth/login, GET /auth/me).
type UserRead = { id: number; role: UserRole; full_name: string; email: string };

function toUser(user: UserRead): User {
  return { id: user.id, role: user.role, fullName: user.full_name, email: user.email };
}

// Checks the credentials and, if they match, starts a session. Returns null on wrong credentials.
export async function logIn(email: string, password: string): Promise<User | null> {
  if (isMockMode) return logInMockUser(email, password);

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
  return toUser(await response.json());
}

// Ends the session on the API and removes the cookies from the browser.
export async function logOut(): Promise<void> {
  if (isMockMode) return logOutMockUser();

  await apiFetch("/auth/logout", { method: "POST" });
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

// cache(): one GET /auth/me per page render, however many components ask.
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (isMockMode) return getMockUser();

  const cookieStore = await cookies();
  if (!cookieStore.has(ACCESS_COOKIE)) return null;

  const response = await apiFetch("/auth/me");
  if (!response.ok) return null;
  return toUser(await response.json());
});

// Call at the top of every protected page and Server Action, with what the user is about to do.
// Signed out → the login page. Wrong role → forbidden.tsx. No backend for it yet → not-found.tsx.
export async function requireAccess(permission: Permission): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isAllowed(user.role, permission)) forbidden();
  if (!isAvailable(permission)) notFound();
  return user;
}

// A new patient makes their own record and login, and is signed in. Phase 2: POST /auth/register.
// A national ID already on file is refused: only reception can link a login to an existing record.
export async function registerPatientAccount(
  patient: PatientInput,
  login: { email: string; password: string },
): Promise<RegistrationErrors | null> {
  const database = getMockDatabase();
  const email = login.email.toLowerCase();
  if (database.users.some((row) => row.nid === patient.nationalId)) return { nationalId: "This national ID is already on file.", isOnFile: true };
  if (database.auth_accounts.some((row) => row.email === email)) return { email: "This email already has a login." };

  const id = getNextId(database.users);
  database.users.push({
    id,
    role: "patient",
    full_name: patient.fullName,
    nid: patient.nationalId,
    sex: patient.sex || "female",
    birth_date: patient.dateOfBirth,
    phone: patient.phone,
    photo_key: null,
    created_at: new Date().toISOString(),
  });
  database.patients.push({
    user_id: id,
    address: patient.address,
    emergency_phone: patient.emergencyPhone,
    blood_type: patient.bloodType,
    registered_by_id: null,
  });
  database.auth_accounts.push({ user_id: id, email, password: login.password, is_active: true });
  await logInMockUser(email, login.password);
  return null;
}

// The email a patient signs in with, or null when they have no login. Phase 2: GET /patients/{id}/account.
export async function getPatientLoginEmail(patientId: number): Promise<string | null> {
  return getMockDatabase().auth_accounts.find((row) => row.user_id === patientId)?.email ?? null;
}

// Reception gives a patient already on file a login. Phase 2: POST /patients/{id}/account.
export async function createPatientLogin(
  patientId: number,
  login: { email: string; password: string },
): Promise<LoginFieldErrors | null> {
  const database = getMockDatabase();
  const email = login.email.toLowerCase();
  if (database.auth_accounts.some((row) => row.user_id === patientId)) return { email: "This patient already has a login." };
  if (database.auth_accounts.some((row) => row.email === email)) return { email: "This email already has a login." };
  database.auth_accounts.push({ user_id: patientId, email, password: login.password, is_active: true });
  return null;
}
