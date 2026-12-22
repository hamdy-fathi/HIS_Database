import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { OperationView } from "@/modules/operations/components/OperationView";

export const metadata: Metadata = { title: "Operation" };

type OperationPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function OperationPage({ params, searchParams }: OperationPageProps) {
  return (
    <ProtectedPage permission="viewOperations">
      <OperationView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
