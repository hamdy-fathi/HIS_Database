import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { isMockMode } from "@/mocks/mode";
import { RegisterForm } from "@/modules/auth/components/RegisterForm";
import { SignInLayout } from "@/modules/auth/components/SignInLayout";

export const metadata: Metadata = { title: "Register as a patient" };

const linkClasses = "font-semibold text-ink underline";

// The same doors as the sign-in page, and a longer form.
export default function RegisterPage() {
  return (
    <SignInLayout title="Register as a patient" isWide>
      <p className="mb-3 max-w-[70ch] text-muted">
        For people new to the Renal Department. You will see your visits, dialysis sessions and files in one place.
        Already registered?{" "}
        <Link href="/login" className={linkClasses}>
          Sign in
        </Link>
        {!isMockMode && (
          <>
            . Already a patient here, without a login?{" "}
            <Link href="/claim-login" className={linkClasses}>
              Get your login
            </Link>
          </>
        )}
      </p>
      {/* The birth date field needs today's date, which is read when the page is opened. */}
      <Suspense fallback={<PageSkeleton />}>
        <RegisterForm usesPhoneCode={!isMockMode} />
      </Suspense>
    </SignInLayout>
  );
}
