import type { Metadata } from "next";
import { RescheduleView } from "@/modules/appointments/components/RescheduleView";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";

export const metadata: Metadata = { title: "Reschedule visit" };

type RescheduleAppointmentPageProps = {
  params: Promise<{ id: string }>;
};

export default function RescheduleAppointmentPage({ params }: RescheduleAppointmentPageProps) {
  return (
    <ProtectedPage permission="changeAppointments">
      <RescheduleView params={params} />
    </ProtectedPage>
  );
}
