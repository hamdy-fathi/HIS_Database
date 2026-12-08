import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getCurrentStaff } from "@/modules/auth/api";
import { LoginForm } from "@/modules/auth/components/LoginForm";

// The landing page's sign-in area: the form, or a way in for staff who are already signed in.
// Reads the session cookie, so it must be rendered inside a <Suspense> boundary.
export async function SignInPanel() {
  const staff = await getCurrentStaff();
  if (!staff) return <LoginForm />;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-ink-2">
        You are signed in as <span className="font-bold text-ink">{staff.fullName}</span>.
      </p>
      <Link href="/patients" className={`${getButtonClasses({ size: "large" })} w-full`}>
        Open patient records
        <Icon name="arrowRight" className="size-[18px] transition-transform duration-200 group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
