import { getCurrentStaff } from "@/modules/auth/api";

// Shown on the blue rail. Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function CurrentStaffName() {
  const staff = await getCurrentStaff();
  if (!staff) return null;

  return (
    <p className="text-sm leading-snug text-primary-200">
      Signed in as
      <span className="block text-base font-semibold text-white">{staff.fullName}</span>
    </p>
  );
}
