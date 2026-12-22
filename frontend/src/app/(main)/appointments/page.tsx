import type { Metadata } from "next";
import { AppointmentsListView } from "@/modules/appointments/components/AppointmentsListView";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";

export const metadata: Metadata = { title: "Appointments" };

type AppointmentsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function AppointmentsPage({ searchParams }: AppointmentsPageProps) {
  return (
    <ProtectedPage permission="viewAppointments">
      <AppointmentsListView searchParams={searchParams} />
    </ProtectedPage>
  );
}
