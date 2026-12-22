import { Suspense } from "react";
import { HangingSign } from "@/components/ui/HangingSign";
import { Logo } from "@/components/ui/Logo";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { cn } from "@/lib/cn";
import { RedirectIfSignedIn } from "@/modules/auth/components/RedirectIfSignedIn";
import { SignInScene } from "@/modules/auth/components/SignInScene";

type SignInLayoutProps = {
  title: string;
  isWide?: boolean; // a long form (registration): a narrow strip of doors and a wide form beside it
  children: React.ReactNode;
};

// The pages people use before they are signed in (sign in, register, get a login, forgotten password):
// the department's doors on one side, the form on the other. "group": the doors open while the form
// is being sent. Someone already signed in goes on to their own start page.
export function SignInLayout({ title, isWide = false, children }: SignInLayoutProps) {
  return (
    <main
      className={cn(
        "group grid min-h-svh max-lg:grid-rows-[auto_1fr]",
        isWide ? "lg:grid-cols-[3fr_8fr]" : "lg:grid-cols-[7fr_5fr]",
      )}
    >
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      <div
        className={cn(
          "relative h-40 overflow-hidden bg-wall sm:max-lg:h-56",
          isWide ? "lg:sticky lg:top-0 lg:h-svh" : "lg:h-auto",
        )}
      >
        <SignInScene />
        <HangingSign href="/" tone="plaque" aria-label="HIS home page" className="absolute top-5 left-3 py-1 pr-4 pl-3 sm:left-[5%]">
          <Logo />
        </HangingSign>
      </div>

      <section
        className={cn(
          "mx-auto flex w-[88%] animate-rise flex-col py-6",
          isWide ? "max-w-5xl gap-3" : "max-w-112 justify-center gap-6 short:gap-4 short:py-3",
        )}
      >
        <div className={cn("flex justify-between gap-4", isWide ? "items-start" : "items-center")}>
          <h1 className="font-display text-[clamp(2.5rem,4vw,3.75rem)] leading-[1.02] font-bold text-balance">{title}</h1>
          <ThemeSwitch compact />
        </div>
        {children}
      </section>
    </main>
  );
}
