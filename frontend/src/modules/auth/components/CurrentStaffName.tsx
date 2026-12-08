import { getInitials } from "@/lib/initials";
import { getCurrentStaff } from "@/modules/auth/api";

// Shown at the foot of the sidebar. Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function CurrentStaffName() {
  const staff = await getCurrentStaff();
  if (!staff) return null;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-side-active text-xs font-bold text-side-active-ink font-stretch-expanded"
      >
        {getInitials(staff.fullName)}
      </span>
      <p className="min-w-0 text-xs leading-snug text-side-muted">
        Signed in as
        <span className="block truncate text-sm font-semibold text-side-ink">{staff.fullName}</span>
      </p>
    </div>
  );
}
