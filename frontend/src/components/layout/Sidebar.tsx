import { Suspense } from "react";
import { AppIdentity } from "@/components/layout/AppIdentity";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { LiveryBand } from "@/components/ui/LiveryBand";

type SidebarProps = {
  footer?: React.ReactNode; // e.g. who is signed in and the logout button
};

// The livery-blue rail. Below the xl breakpoint (1280px) it becomes a one-row bar on top of the
// page: at 1024px (a common projector width) a side column would push the table's actions off screen.
export function Sidebar({ footer }: SidebarProps) {
  return (
    <aside className="flex shrink-0 flex-col bg-primary-700 text-white xl:w-64">
      <LiveryBand size="thin" />
      <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 xl:flex-col xl:flex-nowrap xl:items-stretch xl:gap-0 xl:py-6">
        <div className="px-2 xl:mb-8">
          <AppIdentity tone="onBlue" />
        </div>

        {/* SidebarNav reads the URL. On pages with dynamic URLs (e.g. /patients/[id])
            Next.js requires a Suspense boundary around it. */}
        <Suspense>
          <SidebarNav />
        </Suspense>

        {footer && (
          <div className="ml-auto px-2 xl:mt-auto xl:ml-0 xl:border-t xl:border-white/15 xl:pt-4">{footer}</div>
        )}
      </div>
    </aside>
  );
}
