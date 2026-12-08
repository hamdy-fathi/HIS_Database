import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

type PatientsEmptyStateProps = {
  query: string; // the search that found nothing, or "" when there are no patients at all
};

// What the list shows when it has no rows, with the obvious next step.
export function PatientsEmptyState({ query }: PatientsEmptyStateProps) {
  return (
    <div className="mx-auto max-w-sm space-y-3">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary-100 text-primary-700">
        <Icon name={query ? "search" : "users"} className="size-6" />
      </span>
      <p className="text-lg font-semibold text-slate-950">
        {query ? `No patients match “${query}”` : "No patients registered yet"}
      </p>
      <p className="text-slate-600">
        {query ? "Check the spelling, or search by the patient's ID." : "Register the first patient to start the list."}
      </p>
      <div className="pt-1">
        {query ? (
          <Link href="/patients" className={getButtonClasses({ variant: "secondary" })}>
            Clear search
          </Link>
        ) : (
          <Link href="/patients/new" className={getButtonClasses()}>
            <Icon name="userPlus" className="size-4" />
            Register patient
          </Link>
        )}
      </div>
    </div>
  );
}
