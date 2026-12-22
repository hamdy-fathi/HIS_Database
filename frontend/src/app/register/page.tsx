import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HangingSign } from "@/components/ui/HangingSign";
import { Logo } from "@/components/ui/Logo";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { RedirectIfSignedIn } from "@/modules/auth/components/RedirectIfSignedIn";
import { RegisterForm } from "@/modules/auth/components/RegisterForm";
import { SignInScene } from "@/modules/auth/components/SignInScene";
import { isAvailable } from "@/modules/auth/permissions";

export const metadata: Metadata = { title: "Register as a patient" };

// The same doors as the sign-in page, and a longer form. "group": the doors open while registering.
export default function RegisterPage() {
  if (!isAvailable("viewOwnRecord")) notFound(); // no registration endpoint yet

  return (
    <main className="group grid min-h-svh max-lg:grid-rows-[auto_1fr] lg:grid-cols-[3fr_8fr]">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      <div className="relative h-40 overflow-hidden sm:max-lg:h-56 bg-wall lg:sticky lg:top-0 lg:h-svh">
        <SignInScene />
        <HangingSign href="/" tone="plaque" aria-label="HIS home page" className="absolute top-5 left-3 sm:left-[5%] py-1 pr-4 pl-3">
          <Logo />
        </HangingSign>
      </div>

      <section className="mx-auto w-[88%] max-w-5xl animate-rise py-6">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-display text-[clamp(2.5rem,4vw,3.75rem)] leading-[1.02] font-bold text-balance">
            Register as a patient
          </h1>
          <ThemeSwitch compact />
        </div>
        <div className="mt-3 flex flex-col gap-3">
          <p className="mb-3 max-w-[70ch] text-muted">
            For people new to the Renal Department. You will see your visits, dialysis sessions and files in one place.
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-ink underline">
              Sign in
            </Link>
          </p>
          {/* The birth date field needs today's date, which is read when the page is opened. */}
          <Suspense fallback={<PageSkeleton />}>
            <RegisterForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
