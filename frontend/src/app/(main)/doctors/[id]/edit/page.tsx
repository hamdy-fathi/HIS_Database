import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { EditDoctorView } from "@/modules/doctors/components/EditDoctorView";

export const metadata: Metadata = { title: "Edit doctor" };

type EditDoctorPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function EditDoctorPage({ params, searchParams }: EditDoctorPageProps) {
  return (
    <ProtectedPage permission="manageAccounts">
      <EditDoctorView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
