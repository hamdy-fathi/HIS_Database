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
          <div className="flex items-center gap-4 xl:block xl:space-y-3">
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
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 xl:px-8 xl:py-8">{children}</div>
      </main>
    </div>
  );
}
