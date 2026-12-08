import { Suspense } from "react";
import { AppIdentity } from "@/components/layout/AppIdentity";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";

type SidebarProps = {
  footer?: React.ReactNode; // e.g. who is signed in and the logout button
};

// The deep teal rail with its dotted texture. Below the xl breakpoint (1280px) it becomes a bar on
// top of the page: at 1024px (a common projector width) a side column would push the table's
// actions off screen.
export function Sidebar({ footer }: SidebarProps) {
  return (
    <aside className="flex shrink-0 flex-col border-side-line bg-side bg-dots text-side-ink [--dots:var(--color-side-dot)] xl:w-62 xl:border-r">
      <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 xl:flex-col xl:flex-nowrap xl:items-stretch xl:gap-9 xl:py-6">
        <div className="animate-fade px-1.5">
          <AppIdentity surface="side" />
        </div>

        {/* SidebarNav reads the URL. On pages with dynamic URLs (e.g. /patients/[id])
            Next.js requires a Suspense boundary around it. */}
        <Suspense>
          <SidebarNav />
        </Suspense>

        <div className="ml-auto flex flex-wrap items-center gap-4 xl:mt-auto xl:ml-0 xl:flex-col xl:items-stretch">
          <ThemeSwitch className="w-50 xl:w-auto" />
          {footer && <div className="xl:border-t xl:border-side-line xl:px-1.5 xl:pt-4">{footer}</div>}
        </div>
      </div>
    </aside>
  );
}
