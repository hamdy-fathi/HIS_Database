import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatePanel } from "@/components/ui/StatePanel";

// Shown inside the app shell for a record that does not exist (e.g. /patients/9999/edit).
export default function NotFound() {
  return (
    <Card className="mx-auto mt-16 max-w-xl px-4 py-8">
      <StatePanel
        icon="search"
        title="Patient not found"
        titleAs="h1"
        description="This record does not exist. It may have been deleted."
        actions={
          <Link href="/patients" className={getButtonClasses()}>
            Go to patients
          </Link>
        }
      />
    </Card>
  );
}
