import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { OperationsListView } from "@/modules/operations/components/OperationsListView";

export const metadata: Metadata = { title: "Operations" };

type OperationsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function OperationsPage({ searchParams }: OperationsPageProps) {
  return (
    <ProtectedPage permission="viewOperations">
      <OperationsListView searchParams={searchParams} />
    </ProtectedPage>
  );
}
