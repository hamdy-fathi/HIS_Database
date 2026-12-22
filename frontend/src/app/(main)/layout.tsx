import { Suspense } from "react";
import { AppHeader } from "@/components/layout/AppHeader";
import { HeaderScene } from "@/components/layout/HeaderScene";
import { isMockMode } from "@/mocks/mode";
import { CurrentUserName } from "@/modules/auth/components/CurrentUserName";
import { UserNavigation } from "@/modules/auth/components/UserNavigation";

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
        navigation={
          <Suspense>
            <UserNavigation />
          </Suspense>
        }
        account={
          <Suspense>
            <CurrentUserName />
          </Suspense>
        }
        note={isMockMode && "Demo on made-up data"}
        scene={
          <Suspense>
            <HeaderScene>{scene}</HeaderScene>
          </Suspense>
        }
      />
      {/* relative: keeps absolutely positioned screen-reader labels inside the page.
          has-[…]: with a toast up, the page scrolls far enough to bring its last button clear of it. */}
      <main className="page-column relative flex-1 pt-7 pb-16 has-[[role=status]]:pb-28">{children}</main>
    </div>
  );
}
