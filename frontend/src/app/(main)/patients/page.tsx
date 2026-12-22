import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { PatientsListView } from "@/modules/patients/components/PatientsListView";

export const metadata: Metadata = { title: "Patients" };

type PatientsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function PatientsPage({ searchParams }: PatientsPageProps) {
  return (
    <ProtectedPage permission="viewPatients">
      <PatientsListView searchParams={searchParams} />
    </ProtectedPage>
  );
}
