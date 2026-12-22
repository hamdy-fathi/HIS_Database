import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { SessionView } from "@/modules/dialysis/components/SessionView";

export const metadata: Metadata = { title: "Dialysis session" };

type SessionPageProps = {
  params: Promise<{ id: string }>;
};

export default function SessionPage({ params }: SessionPageProps) {
  return (
    <ProtectedPage permission="recordSessions">
      <SessionView params={params} />
    </ProtectedPage>
  );
}
