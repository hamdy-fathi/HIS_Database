import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, API_URL, AUTH_COOKIE_OPTIONS, REFRESH_COOKIE, readAuthCookies } from "@/lib/api-client";
import { isMockMode } from "@/mocks/mode";

// The access cookie lasts 15 minutes, the refresh cookie 7 days. When only the refresh cookie is
// left, swap it for new ones here, before the page renders: pages can't set cookies themselves.
export async function proxy(request: NextRequest) {
  if (isMockMode) return NextResponse.next(); // no API to refresh a token with

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (request.cookies.has(ACCESS_COOKIE) || !refreshToken) return NextResponse.next();

  const apiResponse = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { Cookie: `${REFRESH_COOKIE}=${refreshToken}` },
  });
  const newCookies = apiResponse.ok ? readAuthCookies(apiResponse) : [];

  // The page renders with the new cookies, and the browser stores them.
  // Refresh failed (expired or already used): drop the cookie, so the page sends the user to login.
  if (newCookies.length === 0) request.cookies.delete(REFRESH_COOKIE);
  for (const cookie of newCookies) request.cookies.set(cookie.name, cookie.value);

  const response = NextResponse.next({ request: { headers: request.headers } });
  if (newCookies.length === 0) response.cookies.delete(REFRESH_COOKIE);
  for (const cookie of newCookies) {
    response.cookies.set(cookie.name, cookie.value, { ...AUTH_COOKIE_OPTIONS, maxAge: cookie.maxAge });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
