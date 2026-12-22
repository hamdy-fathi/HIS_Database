import Link from "next/link";
import { Doors } from "@/components/illustrations/Doors";
import { getButtonClasses } from "@/components/ui/Button";
import { StatePanel } from "@/components/ui/StatePanel";

// The page for an address or a record that does not exist: a closed door and the way back.
export function NotFoundPanel() {
  return (
    <StatePanel
      className="mx-auto mt-10 max-w-xl"
      picture={
        <svg viewBox="-80 -176 160 180" aria-hidden="true" className="h-36 w-auto">
          <Doors x={0} floor={0} width={110} height={160} />
        </svg>
      }
      title="Nothing behind this door"
      titleAs="h1"
      description="There is no page or record at this address. It may have been deleted, or the link may be mistyped."
      actions={
        <Link href="/login" className={getButtonClasses()}>
          Go to my start page
        </Link>
      }
    />
  );
}
