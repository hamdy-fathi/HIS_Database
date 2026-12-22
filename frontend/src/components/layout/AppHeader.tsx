import { HangingSign } from "@/components/ui/HangingSign";
import { Logo } from "@/components/ui/Logo";

type AppHeaderProps = {
  navigation: React.ReactNode; // the signs, the menu and Log out, for this person's role
  account: React.ReactNode; // who is signed in
  note?: React.ReactNode; // e.g. that this is the demo on made-up data
  scene?: React.ReactNode; // a strip of the room for this page (the patient list's waiting room)
};

// The top of every screen inside the app: a painted wall with signs hanging from the ceiling, and
// who is signed in painted on the brick band. Pages with a room of their own (a scene) get a
// taller wall, with the room standing on its floor; only where there is space for it.
export function AppHeader({ navigation, account, note, scene }: AppHeaderProps) {
  return (
    <header className="flex flex-col bg-[linear-gradient(to_top,var(--color-floor)_0_4px,var(--color-dado)_0_48px,var(--color-rail)_0_52px,var(--color-wall)_0)]">
      <div className="page-column flex items-start gap-x-3">
        <HangingSign href="/" tone="plaque" aria-label="HIS home page" className="mt-5 py-1 pr-4 pl-3">
          <Logo />
        </HangingSign>
        <div className="flex min-w-0 flex-1 items-start justify-end gap-x-3 xl:justify-between">{navigation}</div>
      </div>
      <div className="page-column flex items-end justify-between gap-x-6">
        <div className="flex h-12 shrink-0 items-center pb-1 text-base text-white max-sm:hidden">{note}</div>
        <div className="mt-2 hidden min-w-0 flex-1 @container lg:block [&>svg]:-mt-9" aria-hidden="true">
          {scene}
        </div>
        <div className="mt-6 flex h-12 min-w-0 items-center pb-1 text-base text-white max-sm:ml-auto">{account}</div>
      </div>
    </header>
  );
}
