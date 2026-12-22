import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { DashboardView } from "@/modules/dashboard/components/DashboardView";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <ProtectedPage permission="viewDashboard">
      <DashboardView />
    </ProtectedPage>
  );
}
