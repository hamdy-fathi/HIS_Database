import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";

type DialysisHeaderProps = {
  description: string; // how many the tab shows
};

// The dialysis page's title, above both its tabs.
export async function DialysisHeader({ description }: DialysisHeaderProps) {
  const user = await getCurrentUser();
  return (
    <PageHeader
      title="Dialysis"
      description={description}
      actions={
        can(user, "planDialysis") && (
          <Link href="/dialysis/schedules/new" className={getButtonClasses()}>
            Create schedule
          </Link>
        )
      }
    />
  );
}
