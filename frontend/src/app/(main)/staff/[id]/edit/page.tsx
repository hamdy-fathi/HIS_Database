import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { EditStaffView } from "@/modules/staff/components/EditStaffView";

export const metadata: Metadata = { title: "Edit staff account" };

type EditStaffPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditStaffPage({ params }: EditStaffPageProps) {
  return (
    <ProtectedPage permission="manageAccounts">
      <EditStaffView params={params} />
    </ProtectedPage>
  );
}
