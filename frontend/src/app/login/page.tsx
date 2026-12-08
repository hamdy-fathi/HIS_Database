import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppIdentity } from "@/components/layout/AppIdentity";
import { BrandHeadline } from "@/components/ui/BrandHeadline";
import { HeartbeatLine } from "@/components/ui/HeartbeatLine";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { APP_NAME } from "@/config/app";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import { RedirectIfSignedIn } from "@/modules/auth/components/RedirectIfSignedIn";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grid min-h-full lg:grid-cols-2">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>

      {/* The brand side: deep teal with dots, the big lettering, and the heartbeat line along the bottom. */}
      <section className="relative flex flex-col gap-12 overflow-hidden bg-brand bg-dots px-6 pt-11 pb-40 text-brand-ink sm:px-14">
        <Link href="/" className="animate-fade self-start rounded-lg text-inherit no-underline">
          <AppIdentity />
        </Link>
        <div className="flex flex-1 animate-rise flex-col justify-center gap-5">
          <BrandHeadline as="p" className="text-[clamp(3rem,5.4vw,5rem)]" />
          <p className="max-w-md text-lg text-brand-muted">
            Register, find and update the department&apos;s patients, with a photo on every record.
          </p>
        </div>
        <HeartbeatLine className="absolute inset-x-0 bottom-9 h-28 opacity-55" />
      </section>

      <section className="flex flex-col gap-8 bg-surface px-6 pt-8 pb-10 sm:px-14">
        <ThemeSwitch tone="onSurface" className="w-50 animate-fade self-end" />
        <div className="flex flex-1 items-center justify-center">
          <div className="flex w-full max-w-100 flex-col gap-8">
            <div className="flex animate-rise flex-col gap-2.5">
              <h1 className="text-4xl leading-tight font-extrabold tracking-tight text-ink">Staff sign in</h1>
              <p className="text-base text-muted">Use your staff account to open patient records.</p>
            </div>
            <div className="animate-rise [animation-delay:120ms]">
              <LoginForm />
            </div>
            <p className="animate-rise border-t border-line-2 pt-5 text-sm text-muted [animation-delay:240ms]">
              Only Renal Department staff can sign in.{" "}
              <Link href="/" className="font-bold text-primary-text hover:underline">
                About this system
              </Link>
            </p>
          </div>
        </div>
        <p className="text-[13px] text-muted">
          <span className="font-extrabold font-stretch-expanded">{APP_NAME}</span> · Hospital Information System
        </p>
      </section>
    </main>
  );
}
