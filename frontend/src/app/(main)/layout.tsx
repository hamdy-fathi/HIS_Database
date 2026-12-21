import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { CurrentStaffName } from "@/modules/auth/components/CurrentStaffName";
import { LogoutButton } from "@/modules/auth/components/LogoutButton";

type MainLayoutProps = {
  children: React.ReactNode;
  scene: React.ReactNode; // the @scene slot: the strip of room a page draws into the header, if any
};

// The app shell: every page inside (main)/ gets the header of hanging signs.
// Each page still checks the session itself; this layout only shows who is signed in.
export default function MainLayout({ children, scene }: MainLayoutProps) {
  return (
    <div className="flex min-h-full flex-col">
      <AppHeader
        staff={
          <Suspense>
            <CurrentStaffName />
          </Suspense>
        }
        logout={<LogoutButton />}
        scene={scene}
      />
      {/* relative: keeps absolutely positioned screen-reader labels inside the page. */}
      <main className="relative mx-auto w-full max-w-[1500px] flex-1 px-[3.4%] pt-7 pb-16">{children}</main>
    </div>
  );
}
