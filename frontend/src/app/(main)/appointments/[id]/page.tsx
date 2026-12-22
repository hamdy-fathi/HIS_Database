import type { Metadata } from "next";
import { AppointmentView } from "@/modules/appointments/components/AppointmentView";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";

export const metadata: Metadata = { title: "Visit" };

type AppointmentPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function AppointmentPage({ params, searchParams }: AppointmentPageProps) {
  return (
    <ProtectedPage permission="viewAppointments">
      <AppointmentView params={params} searchParams={searchParams} />
    </ProtectedPage>
  );
}
