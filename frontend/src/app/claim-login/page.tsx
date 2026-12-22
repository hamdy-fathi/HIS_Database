import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isMockMode } from "@/mocks/mode";
import { ClaimLoginForm } from "@/modules/auth/components/ClaimLoginForm";
import { SignInLayout } from "@/modules/auth/components/SignInLayout";

export const metadata: Metadata = { title: "Get your login" };

// A patient the hospital already has on file (registered at the desk) makes their own login.
// The phone on file proves it is them, with a texted code: the API's, so not in mock mode.
export default function ClaimLoginPage() {
  if (isMockMode) notFound();

  return (
    <SignInLayout title="Get your login">
      <p className="text-muted">
        For patients registered at the reception desk. Your record is already here: this gives you a login to see it.
      </p>
      <ClaimLoginForm />
      <p className="text-base text-muted">
        Never been to the department?{" "}
        <Link href="/register" className="font-semibold text-ink underline">
          Register as a patient
        </Link>
        . Have a login?{" "}
        <Link href="/login" className="font-semibold text-ink underline">
          Sign in
        </Link>
      </p>
    </SignInLayout>
  );
}
