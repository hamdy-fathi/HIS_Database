"use client"; // error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { Button, getButtonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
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
    <Card className="mx-auto mt-16 max-w-xl px-4 py-8">
      <StatePanel
        icon="alert"
        tone="danger"
        title="Something went wrong"
        titleAs="h1"
        description="The page could not be loaded. Nothing you saved earlier is lost."
        actions={
          <>
            <Button onClick={retry}>
              <Icon name="refresh" className="size-[18px]" />
              Try again
            </Button>
            <Link href="/patients" className={getButtonClasses({ variant: "secondary" })}>
              Go to patients
            </Link>
          </>
        }
      />
    </Card>
  );
}
