import Link from "next/link";
import { Chair } from "@/components/illustrations/Chair";
import { getButtonClasses } from "@/components/ui/Button";
import { StatePanel } from "@/components/ui/StatePanel";

type PatientsEmptyStateProps = {
  query: string; // the search that found nobody, or "" when no patient is registered yet
};

// What the list shows when it has nobody: an empty waiting room, and the next step.
export function PatientsEmptyState({ query }: PatientsEmptyStateProps) {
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
      title={query ? `Nobody found for “${query}”` : "No patients registered yet"}
      description={
        query
          ? "Check the spelling, try one part of the name, or type the exact patient ID."
          : "The waiting room is empty. Register the first patient to start the list."
      }
      actions={
        <Link href="/patients/new" className={getButtonClasses()}>
          Register patient
        </Link>
      }
    />
  );
}
