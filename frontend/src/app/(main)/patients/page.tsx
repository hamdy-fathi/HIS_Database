import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";
import { requireStaff } from "@/modules/auth/api";
import { PatientsListView } from "@/modules/patients/components/PatientsListView";

export const metadata: Metadata = { title: "Patients" };

type PatientsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PatientsPage({ searchParams }: PatientsPageProps) {
  await requireStaff();

  // The URL is read inside the boundary, not here (see PatientsListView).
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PatientsListView searchParams={searchParams} />
    </Suspense>
  );
}
