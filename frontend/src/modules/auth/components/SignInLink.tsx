import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { getCurrentStaff } from "@/modules/auth/api";

// The landing page's way in: to sign-in, or straight to the records for staff already signed in.
// Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function SignInLink() {
  const staff = await getCurrentStaff();
  if (!staff) {
    return (
      <Link href="/login" className={getButtonClasses({ size: "large" })}>
        Staff sign in
      </Link>
    );
  }
  return (
    <Link href="/patients" className={getButtonClasses({ size: "large" })}>
      Open patient records
    </Link>
  );
}
