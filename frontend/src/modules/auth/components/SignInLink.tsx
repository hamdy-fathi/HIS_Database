import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { getCurrentUser } from "@/modules/auth/api";
import { getHomePath } from "@/modules/auth/permissions";

// The landing page's way in: to sign-in, or straight to their start page for people already signed in.
// Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function SignInLink() {
  const user = await getCurrentUser();
  return (
    <Link href={user ? getHomePath(user) : "/login"} className={getButtonClasses({ size: "large" })}>
      {user ? `Continue as ${user.fullName.split(" ")[0]}` : "Sign in"}
    </Link>
  );
}
