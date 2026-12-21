import Link from "next/link";
import { Chair } from "@/components/illustrations/Chair";
import { getButtonClasses } from "@/components/ui/Button";
import { StatePanel } from "@/components/ui/StatePanel";

// What the list shows when there are no patients yet: an empty waiting room, and the next step.
export function PatientsEmptyState() {
  return (
    <StatePanel
      picture={
        <svg viewBox="-110 -100 220 104" aria-hidden="true" className="h-24 w-auto">
          <g transform="translate(-70 0)">
            <Chair />
          </g>
          <Chair />
          <g transform="translate(70 0)">
            <Chair />
          </g>
        </svg>
      }
      title="No patients registered yet"
      description="The waiting room is empty. Register the first patient to start the list."
      actions={
        <Link href="/patients/new" className={getButtonClasses()}>
          Register patient
        </Link>
      }
    />
  );
}
