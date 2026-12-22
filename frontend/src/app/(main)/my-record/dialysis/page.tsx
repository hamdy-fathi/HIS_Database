import type { Metadata } from "next";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";
import { OwnScheduleView } from "@/modules/dialysis/components/OwnScheduleView";

export const metadata: Metadata = { title: "Choose your dialysis days" };

type OwnSchedulePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function OwnSchedulePage({ searchParams }: OwnSchedulePageProps) {
  return (
    <ProtectedPage permission="planOwnDialysis">
      <OwnScheduleView searchParams={searchParams} />
    </ProtectedPage>
  );
}
