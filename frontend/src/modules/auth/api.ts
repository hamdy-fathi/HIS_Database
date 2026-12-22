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
  toFormFieldErrors,
} from "@/lib/api-client";
import { getMockUser, logInMockUser, logOutMockUser } from "@/mocks/auth";
import { getMockDatabase, getNextId } from "@/mocks/database";
import { isMockMode } from "@/mocks/mode";
import { isAllowed, isAvailable, type Permission } from "@/modules/auth/permissions";
import type { User, UserRole } from "@/modules/auth/types";
import type { LoginFieldErrors, PhoneCodeErrors, PhoneCodeField, RegistrationErrors } from "@/modules/auth/validation";
import { PATIENT_FORM_FIELDS, toPatientFields } from "@/modules/patients/api";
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

  await keepAuthCookies(response);
  return toUser(await response.json());
}

// The API signed someone in (login, sign-up, claim): give the browser the same cookies.
async function keepAuthCookies(response: Response): Promise<void> {
  const cookieStore = await cookies();
  for (const cookie of readAuthCookies(response)) {
    cookieStore.set(cookie.name, cookie.value, { ...AUTH_COOKIE_OPTIONS, maxAge: cookie.maxAge });
  }
}

async function dropAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

async function postJson(path: string, body: object): Promise<Response> {
  return apiFetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

// API field name → form field name, for the forms that make or change a login.
const LOGIN_FORM_FIELDS: Record<string, PhoneCodeField> = {
  nid: "nationalId",
  code: "code",
  email: "email",
  password: "password",
  new_password: "password",
};

// The problems the API found with a phone-code form: 422 per field, 409 a taken email,
// 401 a wrong code (or, where the national ID is asked, a wrong ID: the API doesn't say which).
async function readPhoneCodeErrors(response: Response, wrongCodeMessage: string): Promise<PhoneCodeErrors> {
  const { message, fieldErrors } = await readApiError(response);
  if (response.status === 401) return { code: wrongCodeMessage };
  if (response.status === 409) return { email: message };
  if (response.status === 422) return toFormFieldErrors(fieldErrors, LOGIN_FORM_FIELDS);
  throw new Error(message);
}

const WRONG_CODE = "This code is not right. Check the text message, or send a new code.";
const WRONG_ID_OR_CODE = "The national ID or the code is not right. Check both, or send a new code.";

// Step 1 of each flow below: text a code to a phone. Returns the problem to show, or null when it was sent.
async function requestCode(path: string, body: object): Promise<string | null> {
  const response = await postJson(path, body);
  if (response.ok) return null;
  const { message, fieldErrors } = await readApiError(response);
  if (response.status === 422) return Object.values(fieldErrors)[0] ?? message;
  throw new Error(message);
}

// Registration, step 1: a code to the phone the new patient typed. POST /auth/register/request
export async function requestSignUpCode(phone: string): Promise<string | null> {
  return requestCode("/auth/register/request", { phone });
}

// Registration, step 2: the record, the login and the code, then the patient is signed in.
// POST /auth/register/verify. A national ID already on file → isOnFile: they claim a login instead.
export async function signUpPatient(
  patient: PatientInput,
  login: { email: string; password: string },
  code: string,
): Promise<RegistrationErrors | null> {
  // Only the fields the API knows: it refuses any other key with a 422.
  const response = await postJson("/auth/register/verify", {
    ...toPatientFields(patient),
    email: login.email,
    password: login.password,
    code,
  });
  if (response.ok) {
    await keepAuthCookies(response);
    return null;
  }

  const { message, fieldErrors } = await readApiError(response);
  if (response.status === 401) return { code: WRONG_CODE };
  if (response.status === 409) {
    // Two unique values can be taken: the national ID (a person on file) or the email.
    return message.includes("national ID") ? { nationalId: message, isOnFile: true } : { email: message };
  }
  if (response.status === 422) {
    const errors = toFormFieldErrors(fieldErrors, { ...PATIENT_FORM_FIELDS, email: "email", password: "password", code: "code" });
    // A problem with no field on the form must not look like nothing happened.
    if (Object.keys(errors).length > 0) return errors;
  }
  throw new Error(message);
}

// A patient on file gets a login, step 1: a code to the phone the hospital has for this national ID.
// POST /auth/claim/request. The API answers the same whether or not the ID is on file.
export async function requestClaimCode(nationalId: string): Promise<string | null> {
  return requestCode("/auth/claim/request", { nid: nationalId });
}

// Step 2: the code, then the new login is made and the patient is signed in. POST /auth/claim/verify
export async function claimPatientLogin(
  nationalId: string,
  code: string,
  login: { email: string; password: string },
): Promise<PhoneCodeErrors | null> {
  const response = await postJson("/auth/claim/verify", { nid: nationalId, code, ...login });
  if (!response.ok) return readPhoneCodeErrors(response, WRONG_ID_OR_CODE);
  await keepAuthCookies(response);
  return null;
}

// A forgotten password, step 1: a code to the phone on file. Any role with a login.
// POST /auth/password-reset/request. The API answers the same whether or not the ID has a login.
export async function requestPasswordResetCode(nationalId: string): Promise<string | null> {
  return requestCode("/auth/password-reset/request", { nid: nationalId });
}

// Step 2: the code and the new password. The API signs the person out everywhere, so this browser
// drops its cookies too and they sign in again. POST /auth/password-reset/verify
export async function resetPassword(nationalId: string, code: string, newPassword: string): Promise<PhoneCodeErrors | null> {
  const response = await postJson("/auth/password-reset/verify", { nid: nationalId, code, new_password: newPassword });
  if (!response.ok) return readPhoneCodeErrors(response, WRONG_ID_OR_CODE);
  await dropAuthCookies();
  return null;
}

// Ends the session on the API and removes the cookies from the browser.
export async function logOut(): Promise<void> {
  if (isMockMode) return logOutMockUser();

  await apiFetch("/auth/logout", { method: "POST" });
  await dropAuthCookies();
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

// Mock mode only: a new patient makes their own record and login in one step, and is signed in.
// (The API checks the phone first: requestSignUpCode, then signUpPatient.)
// A national ID already on file is refused: in mock mode only reception can link a login to it.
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

// The email a patient signs in with, or null when they have no login (GET /patients/{id}/account).
export async function getPatientLoginEmail(patientId: number): Promise<string | null> {
  if (isMockMode) return getMockDatabase().auth_accounts.find((row) => row.user_id === patientId)?.email ?? null;

  const response = await apiFetch(`/patients/${patientId}/account`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error((await readApiError(response)).message);
  return ((await response.json()) as { email: string | null }).email;
}

// Reception gives a patient already on file a login: POST /patients/{id}/account. The patient is at
// the desk, so no phone code (patients on their own claim a login with one).
export async function createPatientLogin(
  patientId: number,
  login: { email: string; password: string },
): Promise<LoginFieldErrors | null> {
  if (!isMockMode) {
    const response = await apiFetch(`/patients/${patientId}/account`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(login),
    });
    if (response.ok) return null;
    const { message, fieldErrors } = await readApiError(response);
    // 409: this patient already has a login, or the email is taken. 404: the record is gone.
    if (response.status === 409 || response.status === 404) return { email: message };
    if (response.status !== 422) throw new Error(message);
    return toFormFieldErrors<"email" | "password">(fieldErrors, { email: "email", password: "password" });
  }
  const database = getMockDatabase();
  const email = login.email.toLowerCase();
  if (database.auth_accounts.some((row) => row.user_id === patientId)) return { email: "This patient already has a login." };
  if (database.auth_accounts.some((row) => row.email === email)) return { email: "This email already has a login." };
  database.auth_accounts.push({ user_id: patientId, email, password: login.password, is_active: true });
  return null;
}
