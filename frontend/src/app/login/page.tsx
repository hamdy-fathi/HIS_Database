import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppIdentity } from "@/components/layout/AppIdentity";
import { LiveryBand } from "@/components/ui/LiveryBand";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import { RedirectIfSignedIn } from "@/modules/auth/components/RedirectIfSignedIn";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-full flex-col lg:flex-row">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      {/* The livery side: blue body, big lettering, the checker band along the bottom. */}
      <section className="flex flex-col justify-between bg-primary-700 text-white lg:w-[46%]">
        <div className="px-6 pt-6 sm:px-10 sm:pt-10">
          <Link href="/" className="inline-block rounded-lg no-underline">
            <AppIdentity tone="onBlue" />
          </Link>
        </div>
        <div className="px-6 py-10 sm:px-10">
          <p className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[0.95] font-extrabold tracking-tight uppercase font-stretch-expanded">
            Patient
            <br />
            records
          </p>
          <p className="mt-4 max-w-sm text-lg text-primary-100">
            Register, find and update the department&apos;s patients, with a photo on every record.
          </p>
        </div>
        <LiveryBand size="bold" />
      </section>

      <section className="flex flex-1 items-center justify-center bg-white px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-bold tracking-tight text-slate-950">Staff sign in</h1>
          <p className="mt-2 text-slate-600">Use your staff account to open patient records.</p>
          <div className="mt-8">
            <LoginForm />
          </div>
          <p className="mt-8 border-t border-slate-100 pt-6 text-sm text-slate-500">
            Only Renal Department staff can sign in.{" "}
            <Link href="/" className="font-semibold text-primary-700 hover:underline">
              About this system
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
