import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { ScheduleView } from "@/modules/dialysis/components/ScheduleView";

export const metadata: Metadata = { title: "Dialysis schedule" };

type SchedulePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function SchedulePage({ params, searchParams }: SchedulePageProps) {
  return (
    <ProtectedPage permission="viewSchedules">
      <ScheduleView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
