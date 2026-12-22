import type { Metadata } from "next";
import Link from "next/link";
import { isMockMode } from "@/mocks/mode";
import { DemoSignIns } from "@/modules/auth/components/DemoSignIns";
import { LoginForm } from "@/modules/auth/components/LoginForm";
import { SignInLayout } from "@/modules/auth/components/SignInLayout";

export const metadata: Metadata = { title: "Sign in" };

const linkClasses = "font-semibold text-ink underline";

// The department's doors on the left, the form on the right.
// The whole page fits a laptop screen, with the demo buttons (mock mode) and an error message: check
// that after adding anything here (1280 × 620 is the smallest window it is made for).
// Getting a login for a record on file and a forgotten password need the API's texted codes, so
// mock mode has neither.
export default function LoginPage() {
  return (
    <SignInLayout title="Sign in">
      <LoginForm />
      <div className="flex flex-col gap-1.5 text-base text-muted">
        {!isMockMode && (
          <p>
            <Link href="/forgot-password" className={linkClasses}>
              Forgot your password?
            </Link>
          </p>
        )}
        <p>
          New to the department?{" "}
          <Link href="/register" className={linkClasses}>
            Register as a patient
          </Link>
        </p>
        {!isMockMode && (
          <p>
            Already a patient here, without a login?{" "}
            <Link href="/claim-login" className={linkClasses}>
              Get your login
            </Link>
          </p>
        )}
      </div>
      {isMockMode && <DemoSignIns />}
    </SignInLayout>
  );
}
