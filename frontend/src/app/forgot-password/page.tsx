import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isMockMode } from "@/mocks/mode";
import { ResetPasswordForm } from "@/modules/auth/components/ResetPasswordForm";
import { SignInLayout } from "@/modules/auth/components/SignInLayout";

export const metadata: Metadata = { title: "Forgot your password" };

// A new password for anyone with a login: patients, doctors, reception and the admin. The phone on
// file proves it is them, with a texted code: the API's, so not in mock mode.
export default function ForgotPasswordPage() {
  if (isMockMode) notFound();

  return (
    <SignInLayout title="New password">
      <ResetPasswordForm />
      <p className="text-base text-muted">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-ink underline">
          Sign in
        </Link>
      </p>
    </SignInLayout>
  );
}
