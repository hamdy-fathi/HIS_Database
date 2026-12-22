import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/ui/Logo";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import { RedirectIfSignedIn } from "@/modules/auth/components/RedirectIfSignedIn";
import { SignInScene } from "@/modules/auth/components/SignInScene";

export const metadata: Metadata = { title: "Sign in" };

// The department's doors on the left, the form on the right. "group": the doors open while signing in.
export default function LoginPage() {
  return (
    <main className="group grid min-h-svh lg:grid-cols-[7fr_5fr]">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      <div className="relative h-72 overflow-hidden bg-wall lg:h-auto">
        <SignInScene />
      </div>

      <section className="flex flex-col gap-8 px-[6%] pt-7 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" aria-label="HIS, about this system" className="text-ink no-underline">
            <Logo />
          </Link>
          <ThemeSwitch />
        </div>
        <div className="flex flex-1 items-center">
          <div className="flex w-full max-w-108 animate-rise flex-col gap-8">
            <h1 className="font-display text-[clamp(2.75rem,4.6vw,4.4rem)] leading-[1.02] font-bold">Staff sign in</h1>
            <LoginForm />
            <p className="text-base text-muted">
              Only Renal Department staff can sign in.{" "}
              <Link href="/" className="font-semibold text-ink underline">
                About this system
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
