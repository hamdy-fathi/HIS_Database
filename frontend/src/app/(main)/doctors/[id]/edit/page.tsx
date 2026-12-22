import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { EditDoctorView } from "@/modules/doctors/components/EditDoctorView";

export const metadata: Metadata = { title: "Edit doctor" };

type EditDoctorPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditDoctorPage({ params }: EditDoctorPageProps) {
  return (
    <ProtectedPage permission="manageAccounts">
      <EditDoctorView params={params} />
    </ProtectedPage>
  );
}
