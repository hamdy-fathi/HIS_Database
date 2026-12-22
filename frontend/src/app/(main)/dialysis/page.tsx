import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { DialysisView } from "@/modules/dialysis/components/DialysisView";

export const metadata: Metadata = { title: "Dialysis" };

type DialysisPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function DialysisPage({ searchParams }: DialysisPageProps) {
  return (
    <ProtectedPage permission="viewDialysis">
      <DialysisView searchParams={searchParams} />
    </ProtectedPage>
  );
}
