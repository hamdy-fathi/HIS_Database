import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { InquiriesView } from "@/modules/inquiries/components/InquiriesView";

export const metadata: Metadata = { title: "Inquiries" };

type InquiriesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function InquiriesPage({ searchParams }: InquiriesPageProps) {
  return (
    <ProtectedPage permission="handleInquiries">
      <InquiriesView searchParams={searchParams} />
    </ProtectedPage>
  );
}
