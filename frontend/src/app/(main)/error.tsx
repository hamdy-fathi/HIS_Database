"use client"; // error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

// Shown inside the app shell when a page fails, so staff can retry without losing their place.
export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-8 text-center shadow-card ring-1 ring-slate-900/5">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <Icon name="alert" className="size-6" />
      </span>
      <h1 className="mt-4 text-2xl font-bold text-slate-950">Something went wrong</h1>
      <p className="mt-2 text-slate-600">The page could not be loaded. Nothing you saved earlier is lost.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={retry}>Try again</Button>
        <Link href="/patients" className={getButtonClasses({ variant: "secondary" })}>
          Go to patients
        </Link>
      </div>
    </div>
  );
}
