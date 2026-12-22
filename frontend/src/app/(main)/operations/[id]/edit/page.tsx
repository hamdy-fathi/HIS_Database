import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { EditOperationView } from "@/modules/operations/components/EditOperationView";

export const metadata: Metadata = { title: "Edit operation" };

type EditOperationPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function EditOperationPage({ params, searchParams }: EditOperationPageProps) {
  return (
    <ProtectedPage permission="editOperations">
      <EditOperationView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
