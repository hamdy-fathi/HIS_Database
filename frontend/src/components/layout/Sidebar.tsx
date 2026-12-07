import { Suspense } from "react";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { APP_NAME, HOSPITAL_NAME } from "@/config/app";

export function Sidebar() {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-gray-200 bg-white p-4">
      <div className="mb-8 flex items-center gap-3 px-2">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary-600 text-sm font-bold text-white">
          {APP_NAME}
        </span>
        <span className="text-sm font-semibold leading-tight">{HOSPITAL_NAME}</span>
      </div>

      {/* SidebarNav reads the URL. On pages with dynamic URLs (e.g. /patients/[id])
          Next.js requires a Suspense boundary around it. */}
      <Suspense>
        <SidebarNav />
      </Suspense>
    </aside>
  );
}
