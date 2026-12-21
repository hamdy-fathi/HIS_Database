import { Suspense } from "react";
import { HangingSign } from "@/components/ui/HangingSign";
import { Logo } from "@/components/ui/Logo";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { AppNavigation } from "@/components/layout/AppNavigation";
import { NavigationSigns } from "@/components/layout/NavigationSigns";

type AppHeaderProps = {
  staff: React.ReactNode; // who is signed in
  logout: React.ReactNode; // the Log out sign
  scene?: React.ReactNode; // a strip of the room for this page (the patient list's waiting room)
};

// The top of every screen inside the app: a painted wall with signs hanging from the ceiling.
// The logo and the pages on the left, who is signed in on the right, and between them the room
// itself on pages that have one. The scene only shows where there is space for it.
export function AppHeader({ staff, logout, scene }: AppHeaderProps) {
  return (
    <header className="relative flex flex-wrap items-start gap-x-6 gap-y-3 bg-[linear-gradient(var(--color-wall)_0_92px,var(--color-rail)_0_96px,var(--color-dado)_0_146px,var(--color-floor)_0)] px-[3.4%] pb-5 lg:h-37.5 lg:flex-nowrap lg:pb-0">
      <nav aria-label="Main" className="flex shrink-0 items-start gap-6">
        <HangingSign href="/patients" tone="plaque" aria-label="HIS, patient list" className="mt-5 py-1 pr-4 pl-3">
          <Logo />
        </HangingSign>
        <Suspense fallback={<NavigationSigns currentPath={null} />}>
          <AppNavigation />
        </Suspense>
      </nav>

      <div className="hidden h-37.5 min-w-0 flex-1 @container lg:block" aria-hidden="true">
        {scene}
      </div>

      <div className="ml-auto flex shrink-0 items-start gap-4 lg:ml-0">
        <div className="mt-5 flex h-12 items-center">{staff}</div>
        <ThemeSwitch className="mt-5" />
        {logout}
      </div>
    </header>
  );
}
