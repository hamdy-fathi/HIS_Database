import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { InquiryView } from "@/modules/contact-inquiries/components/InquiryView";

export const metadata: Metadata = { title: "Inquiry" };

type InquiryPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function InquiryPage({ params, searchParams }: InquiryPageProps) {
  return (
    <ProtectedPage permission="handleInquiries">
      <InquiryView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
