import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { DoctorsListView } from "@/modules/doctors/components/DoctorsListView";

export const metadata: Metadata = { title: "Doctors" };

type DoctorsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function DoctorsPage({ searchParams }: DoctorsPageProps) {
  return (
    <ProtectedPage permission="viewDoctors">
      <DoctorsListView searchParams={searchParams} />
    </ProtectedPage>
  );
}
