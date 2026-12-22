import type { Metadata } from "next";
import { FollowUpView } from "@/modules/appointments/components/FollowUpView";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";

export const metadata: Metadata = { title: "Book follow-up" };

type FollowUpPageProps = {
  params: Promise<{ id: string }>;
};

export default function FollowUpPage({ params }: FollowUpPageProps) {
  return (
    <ProtectedPage permission="completeAppointments">
      <FollowUpView params={params} />
    </ProtectedPage>
  );
}
