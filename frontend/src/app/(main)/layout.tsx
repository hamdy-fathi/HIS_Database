import { Suspense } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { CurrentStaffName } from "@/modules/auth/components/CurrentStaffName";
import { LogoutButton } from "@/modules/auth/components/LogoutButton";

// The app shell: every page inside (main)/ gets the sidebar, with who is signed in at its foot.
// Each page still checks the session itself; this layout only shows who is signed in.
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-col xl:h-full xl:flex-row">
      <Sidebar
        footer={
          <div className="flex items-center gap-2.5">
            <Suspense>
              <CurrentStaffName />
            </Suspense>
            <LogoutButton />
          </div>
        }
      />
      {/* relative: keeps absolutely positioned screen-reader labels inside this scroll area;
          without it they stretch the whole page and add a second scrollbar. */}
      <main className="relative min-w-0 flex-1 xl:overflow-y-auto">
        {/* The dotted band behind the page header; the page's cards overlap its lower edge. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-58 animate-fade border-b border-line bg-band bg-dots [--dots:var(--color-band-dot)]"
        />
        <div className="relative mx-auto max-w-295 px-4 py-6 sm:px-6 xl:px-10 xl:py-10">{children}</div>
      </main>
    </div>
  );
}
