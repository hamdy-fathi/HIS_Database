import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { PatientAccountView } from "@/modules/patients/components/PatientAccountView";

export const metadata: Metadata = { title: "Create patient login" };

type PatientAccountPageProps = {
  params: Promise<{ id: string }>;
};

export default function PatientAccountPage({ params }: PatientAccountPageProps) {
  return (
    <ProtectedPage permission="createPatientLogin">
      <PatientAccountView params={params} />
    </ProtectedPage>
  );
}
