import Link from "next/link";
import { Doors } from "@/components/illustrations/Doors";
import { getButtonClasses } from "@/components/ui/Button";
import { StatePanel } from "@/components/ui/StatePanel";

// Shown inside the app shell when someone opens a page their role may not see (requireAccess).
export default function Forbidden() {
  return (
    <StatePanel
      className="mx-auto mt-10 max-w-xl"
      picture={
        <svg viewBox="-80 -176 160 180" aria-hidden="true" className="h-36 w-auto">
          <Doors x={0} floor={0} width={110} height={160} />
        </svg>
      }
      title="Your account can't open this page"
      titleAs="h1"
      description="It is for another role in the department. If you need it for your work, ask an admin."
      actions={
        <Link href="/login" className={getButtonClasses()}>
          Go to my start page
        </Link>
      }
    />
  );
}
