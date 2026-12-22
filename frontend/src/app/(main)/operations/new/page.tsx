import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { NewOperationView } from "@/modules/operations/components/NewOperationView";

export const metadata: Metadata = { title: "Add operation" };

type NewOperationPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function NewOperationPage({ searchParams }: NewOperationPageProps) {
  return (
    <ProtectedPage permission="planOperations">
      <NewOperationView searchParams={searchParams} />
    </ProtectedPage>
  );
}
