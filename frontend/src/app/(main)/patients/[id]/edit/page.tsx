import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { EditPatientView } from "@/modules/patients/components/EditPatientView";

export const metadata: Metadata = { title: "Edit patient" };

type EditPatientPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function EditPatientPage({ params, searchParams }: EditPatientPageProps) {
  return (
    <ProtectedPage permission="editPatients">
      <EditPatientView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
