import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StatePanel } from "@/components/ui/StatePanel";

// What the list shows when there are no patients yet, with the obvious next step.
export function PatientsEmptyState() {
  return (
    <StatePanel
      icon="users"
      title="No patients registered yet"
      description="Register the first patient to start the list."
      className="py-10"
      actions={
        <Link href="/patients/new" className={getButtonClasses()}>
          <Icon name="userPlus" className="size-[18px]" />
          Register patient
        </Link>
      }
    />
  );
}
