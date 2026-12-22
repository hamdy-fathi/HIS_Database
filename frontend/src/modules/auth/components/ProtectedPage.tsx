import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { requireAccess } from "@/modules/auth/api";
import type { Permission } from "@/modules/auth/permissions";

type ProtectedPageProps = {
  permission: Permission; // what the page lets people do
  children: React.ReactNode; // the page's …View
};

// The lock on every page inside the app. The page's content is not rendered, and its data not read,
// until the signed-in person's role has been checked; until then the loading state shows.
// Typing the address by hand meets the same lock: the login page, "forbidden" or "not found".
export function ProtectedPage(props: ProtectedPageProps) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AccessCheck {...props} />
    </Suspense>
  );
}

async function AccessCheck({ permission, children }: ProtectedPageProps) {
  await requireAccess(permission);
  return children;
}
