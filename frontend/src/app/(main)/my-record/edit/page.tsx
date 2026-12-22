import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { MyDetailsView } from "@/modules/patients/components/MyDetailsView";

export const metadata: Metadata = { title: "My details" };

export default function MyDetailsPage() {
  return (
    <ProtectedPage permission="editOwnRecord">
      <MyDetailsView />
    </ProtectedPage>
  );
}
