import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { OwnOperationView } from "@/modules/operations/components/OwnOperationView";

export const metadata: Metadata = { title: "Choose your operation date" };

type OwnOperationPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function OwnOperationPage({ searchParams }: OwnOperationPageProps) {
  return (
    <ProtectedPage permission="planOwnOperation">
      <OwnOperationView searchParams={searchParams} />
    </ProtectedPage>
  );
}
