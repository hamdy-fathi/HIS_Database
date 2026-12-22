import { getCurrentUser } from "@/modules/auth/api";
import { ROLE_LABELS } from "@/modules/auth/types";

// Who is signed in, and as what, painted on the wall's brick band.
// Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function CurrentUserName() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <p className="truncate leading-tight">
      <span className="sr-only">Signed in as </span>
      <span className="font-semibold">{user.fullName}</span>, {ROLE_LABELS[user.role].toLowerCase()}
    </p>
  );
}
