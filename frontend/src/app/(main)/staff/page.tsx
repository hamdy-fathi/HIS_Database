import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { StaffListView } from "@/modules/staff/components/StaffListView";

export const metadata: Metadata = { title: "Staff accounts" };

type StaffPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function StaffPage({ searchParams }: StaffPageProps) {
  return (
    <ProtectedPage permission="manageAccounts">
      <StaffListView searchParams={searchParams} />
    </ProtectedPage>
  );
}
