"use client"; // error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { getButtonClasses, Button } from "@/components/ui/Button";
import { NumberPlate } from "@/components/ui/NumberPlate";
import { StatePanel } from "@/components/ui/StatePanel";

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
    <StatePanel
      className="mx-auto mt-10 max-w-xl"
      picture={<NumberPlate size="large">!</NumberPlate>}
      title="Something went wrong"
      titleAs="h1"
      description="The page could not be loaded. Nothing you saved earlier is lost."
      actions={
        <>
          <Button onClick={retry}>Try again</Button>
          {/* The login page sends people who are signed in to their own start page. */}
          <Link href="/login" className={getButtonClasses({ variant: "quiet" })}>
            Go to my start page
          </Link>
        </>
      }
    />
  );
}
