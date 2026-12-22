import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/api";
import { getHomePath } from "@/modules/auth/permissions";

// Sends people who are already signed in from the login page to their own start page.
// Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function RedirectIfSignedIn() {
  const user = await getCurrentUser();
  if (user) redirect(getHomePath(user));
  return null;
}
