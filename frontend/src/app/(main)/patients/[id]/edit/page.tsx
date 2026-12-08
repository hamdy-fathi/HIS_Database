import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { requireStaff } from "@/modules/auth/api";
import { EditPatientView } from "@/modules/patients/components/EditPatientView";

export const metadata: Metadata = { title: "Edit patient" };

type EditPatientPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditPatientPage({ params, searchParams }: EditPatientPageProps) {
  await requireStaff();

  // The URL is read inside the boundary, not here (see EditPatientView).
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditPatientView params={params} searchParams={searchParams} />
    </Suspense>
  );
}
