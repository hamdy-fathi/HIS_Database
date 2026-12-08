import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

// What the list shows when there are no patients yet, with the obvious next step.
export function PatientsEmptyState() {
  return (
    <div className="mx-auto max-w-sm space-y-3">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary-100 text-primary-700">
        <Icon name="users" className="size-6" />
      </span>
      <p className="text-lg font-semibold text-slate-950">No patients registered yet</p>
      <p className="text-slate-600">Register the first patient to start the list.</p>
      <div className="pt-1">
        <Link href="/patients/new" className={getButtonClasses()}>
          <Icon name="userPlus" className="size-4" />
          Register patient
        </Link>
      </div>
    </div>
  );
}
