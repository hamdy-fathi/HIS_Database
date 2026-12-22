import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { DoctorProfileView } from "@/modules/doctors/components/DoctorProfileView";

export const metadata: Metadata = { title: "Doctor" };

type DoctorPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function DoctorPage({ params, searchParams }: DoctorPageProps) {
  return (
    <ProtectedPage permission="viewDoctors">
      <DoctorProfileView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
