import { getCurrentStaff } from "@/modules/auth/api";

// Who is signed in, painted on the wall beside the signs.
// Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function CurrentStaffName() {
  const staff = await getCurrentStaff();
  if (!staff) return null;

  return (
    <p className="max-w-48 truncate text-base leading-tight text-ink">
      <span className="sr-only">Signed in as </span>
      {staff.fullName}
    </p>
  );
}
