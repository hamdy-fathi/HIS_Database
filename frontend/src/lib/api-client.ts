import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// The FastAPI backend. Its endpoints, bodies and errors: backend/docs/api-endpoints.md
// Calls go from the Next.js server, never from the browser, so the API needs no CORS for them.
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// The API returns a photo as a path (with ?v= that changes with the photo); the <img> loads it straight
// from the API. Doctors' photos are public; a patient's loads with the staff member's sign-in cookie.
export function toApiPhotoUrl(photoPath: string | null): string | null {
  return photoPath ? `${API_URL}${photoPath}` : null;
}

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

// The API sets its cookies on the Next.js server's request, so we set them again for the browser.
// Path "/" for both (the API uses "/auth" for the refresh token) so proxy.ts can read it on any page.
export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true, // not readable by page scripts
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

type AuthCookie = { name: string; value: string; maxAge: number | undefined };

// Reads the access / refresh cookies from an API response's Set-Cookie headers.
export function readAuthCookies(response: Response): AuthCookie[] {
  return response.headers.getSetCookie().flatMap((header) => {
    const [nameValue, ...attributes] = header.split(";");
    const [name, ...valueParts] = nameValue.trim().split("=");
    if (name !== ACCESS_COOKIE && name !== REFRESH_COOKIE) return [];

    const maxAgeAttribute = attributes.find((part) => part.trim().toLowerCase().startsWith("max-age="));
    const maxAge = maxAgeAttribute ? Number(maxAgeAttribute.split("=")[1]) : undefined;
    return [{ name, value: valueParts.join("="), maxAge }];
  });
}

// Sends a request to the API with the signed-in user's cookies.
// A 401 outside /auth means the session is over, so the user goes back to the login page.
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const cookieStore = await cookies();
  const cookieHeader = [ACCESS_COOKIE, REFRESH_COOKIE]
    .map((name) => cookieStore.get(name))
    .filter((cookie) => cookie !== undefined)
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");

  const headers = new Headers(init.headers);
  if (cookieHeader) headers.set("Cookie", cookieHeader);

  const response = await fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
  if (response.status === 401 && !path.startsWith("/auth/")) redirect("/login");
  return response;
}

export type ApiError = {
  message: string; // one sentence for people
  fieldErrors: Record<string, string>; // API field name → message (422 validation errors)
};

// Reads both error shapes: app errors { error: { message } } and validation errors { detail: [...] }.
export async function readApiError(response: Response): Promise<ApiError> {
  const body = await response.json().catch(() => null);

  if (Array.isArray(body?.detail)) {
    const fieldErrors: Record<string, string> = {};
    // Pydantic starts the messages of custom rules with "Value error, ": people don't need it.
    for (const item of body.detail) fieldErrors[String(item.loc?.[1])] = String(item.msg).replace(/^Value error, /, "");
    return { message: "Some fields are not valid.", fieldErrors };
  }

  return { message: body?.error?.message ?? "Something went wrong, try again.", fieldErrors: {} };
}

// Puts the API's validation messages under the form's own field names, e.g. full_name → fullName.
// Fields the form doesn't have are left out.
export function toFormFieldErrors<Field extends string>(
  fieldErrors: Record<string, string>,
  formFields: Record<string, Field>,
): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  for (const [apiField, message] of Object.entries(fieldErrors)) {
    const formField = formFields[apiField];
    if (formField) errors[formField] = message;
  }
  return errors;
}

// Reads every page of a paged list ({ items, total }), the largest page at a time.
export async function fetchEveryPage<Item>(path: string): Promise<Item[]> {
  const pageSize = 100; // the API's largest page
  const separator = path.includes("?") ? "&" : "?";
  const items: Item[] = [];
  for (let page = 1; ; page++) {
    const response = await apiFetch(`${path}${separator}page=${page}&page_size=${pageSize}`);
    if (!response.ok) throw new Error((await readApiError(response)).message);
    const body: { items: Item[]; total: number } = await response.json();
    items.push(...body.items);
    if (body.items.length === 0 || items.length >= body.total) return items;
  }
}

// What a refused change says: the HTTP status, one sentence, and the API's field messages (422).
export type ApiRefusal = ApiError & { status: number };

// Sends a change with an optional JSON body: the saved row it answers with, or why it was refused.
export async function sendApiChange<Saved>(
  path: string,
  body?: object,
  method: "POST" | "PATCH" | "DELETE" = "POST",
): Promise<{ saved: Saved; error: null } | { saved: null; error: ApiRefusal }> {
  const response = await apiFetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) return { saved: null, error: { status: response.status, ...(await readApiError(response)) } };
  return { saved: await response.json(), error: null };
}
