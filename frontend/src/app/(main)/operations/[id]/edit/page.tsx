import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { EditOperationView } from "@/modules/operations/components/EditOperationView";

export const metadata: Metadata = { title: "Edit operation" };

type EditOperationPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditOperationPage({ params }: EditOperationPageProps) {
  return (
    <ProtectedPage permission="editOperations">
      <EditOperationView params={params} />
    </ProtectedPage>
  );
}
