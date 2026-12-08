import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/modules/auth/api";

// Sends staff who are already signed in away from the login page.
// Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function RedirectIfSignedIn() {
  const staff = await getCurrentStaff();
  if (staff) redirect("/patients");
  return null;
}
