import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Dashboard" };

// Placeholder start page so the app shell has something to show.
export default function DashboardPage() {
  return <PageHeader title="Dashboard" description="Welcome to the Hospital Information System." />;
}
