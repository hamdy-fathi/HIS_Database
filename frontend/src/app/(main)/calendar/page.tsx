import type { Metadata } from "next";
import { CalendarView } from "@/modules/appointments/components/CalendarView";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";

export const metadata: Metadata = { title: "Doctor's calendar" };

type CalendarPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function CalendarPage({ searchParams }: CalendarPageProps) {
  return (
    <ProtectedPage permission="viewAppointments">
      <CalendarView searchParams={searchParams} />
    </ProtectedPage>
  );
}
