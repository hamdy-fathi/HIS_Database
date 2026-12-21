import Link from "next/link";
import { Doors } from "@/components/illustrations/Doors";
import { getButtonClasses } from "@/components/ui/Button";
import { StatePanel } from "@/components/ui/StatePanel";

// Shown inside the app shell for a record that does not exist (e.g. /patients/9999/edit).
export default function NotFound() {
  return (
    <StatePanel
      className="mx-auto mt-10 max-w-xl"
      picture={
        <svg viewBox="-80 -176 160 180" aria-hidden="true" className="h-36 w-auto">
          <Doors x={0} floor={0} width={110} height={160} />
        </svg>
      }
      title="Patient not found"
      titleAs="h1"
      description="There is no record behind this door. It may have been deleted."
      actions={
        <Link href="/patients" className={getButtonClasses()}>
          Go to patients
        </Link>
      }
    />
  );
}
