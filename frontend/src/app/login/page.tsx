import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HangingSign } from "@/components/ui/HangingSign";
import { Logo } from "@/components/ui/Logo";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { isMockMode } from "@/mocks/mode";
import { DemoSignIns } from "@/modules/auth/components/DemoSignIns";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import { RedirectIfSignedIn } from "@/modules/auth/components/RedirectIfSignedIn";
import { SignInScene } from "@/modules/auth/components/SignInScene";
import { isAvailable } from "@/modules/auth/permissions";

export const metadata: Metadata = { title: "Sign in" };

// The department's doors on the left, the form on the right. "group": the doors open while signing in.
// The whole page fits a laptop screen, with the demo buttons and an error message: check that after
// adding anything here (1280 × 620 is the smallest window it is made for).
export default function LoginPage() {
  return (
    <main className="group grid min-h-svh max-lg:grid-rows-[auto_1fr] lg:grid-cols-[7fr_5fr]">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      <div className="relative h-40 overflow-hidden sm:max-lg:h-56 bg-wall lg:h-auto">
        <SignInScene />
        <HangingSign href="/" tone="plaque" aria-label="HIS home page" className="absolute top-5 left-3 sm:left-[5%] py-1 pr-4 pl-3">
          <Logo />
        </HangingSign>
      </div>

      <section className="mx-auto flex w-[88%] max-w-112 animate-rise flex-col justify-center gap-6 py-6 short:gap-4 short:py-3">
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-display text-[clamp(2.5rem,4vw,3.75rem)] leading-[1.02] font-bold">Sign in</h1>
          <ThemeSwitch compact />
        </div>
        <LoginForm />
        <p className="text-base text-muted">
          {isAvailable("viewOwnRecord") ? (
            <>
              New to the department?{" "}
              <Link href="/register" className="font-semibold text-ink underline">
                Register as a patient
              </Link>
            </>
          ) : (
            "Only Renal Department staff can sign in."
          )}
        </p>
        {isMockMode && <DemoSignIns />}
      </section>
    </main>
  );
}
