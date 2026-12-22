import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { SessionView } from "@/modules/dialysis/components/SessionView";

export const metadata: Metadata = { title: "Dialysis session" };

type SessionPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function SessionPage({ params, searchParams }: SessionPageProps) {
  return (
    <ProtectedPage permission="recordSessions">
      <SessionView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
