import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { NewScheduleView } from "@/modules/dialysis/components/NewScheduleView";

export const metadata: Metadata = { title: "Create dialysis schedule" };

type NewSchedulePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function NewSchedulePage({ searchParams }: NewSchedulePageProps) {
  return (
    <ProtectedPage permission="planDialysis">
      <NewScheduleView searchParams={searchParams} />
    </ProtectedPage>
  );
}
