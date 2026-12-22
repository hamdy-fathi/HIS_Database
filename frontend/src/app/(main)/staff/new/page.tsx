import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { NewStaffView } from "@/modules/staff/components/NewStaffView";

export const metadata: Metadata = { title: "Add staff account" };

export default function NewStaffPage() {
  return (
    <ProtectedPage permission="manageAccounts">
      <NewStaffView />
    </ProtectedPage>
  );
}
