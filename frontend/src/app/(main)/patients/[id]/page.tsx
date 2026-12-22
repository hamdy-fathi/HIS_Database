import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { PatientProfileView } from "@/modules/patients/components/PatientProfileView";

export const metadata: Metadata = { title: "Patient" };

type PatientPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function PatientPage({ params, searchParams }: PatientPageProps) {
  return (
    <ProtectedPage permission="viewPatients">
      <PatientProfileView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
