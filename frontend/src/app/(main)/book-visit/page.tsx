import type { Metadata } from "next";
import { OwnVisitView } from "@/modules/appointments/components/OwnVisitView";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";

export const metadata: Metadata = { title: "Book visit" };

type BookVisitPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function BookVisitPage({ searchParams }: BookVisitPageProps) {
  return (
    <ProtectedPage permission="bookOwnVisit">
      <OwnVisitView searchParams={searchParams} />
    </ProtectedPage>
  );
}
