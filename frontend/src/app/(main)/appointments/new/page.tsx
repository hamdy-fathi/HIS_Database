import type { Metadata } from "next";
import { BookingView } from "@/modules/appointments/components/BookingView";
import { ProtectedPage } from "@/modules/auth/components/ProtectedPage";

export const metadata: Metadata = { title: "Book visit" };

type BookAppointmentPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function BookAppointmentPage({ searchParams }: BookAppointmentPageProps) {
  return (
    <ProtectedPage permission="bookAppointments">
      <BookingView searchParams={searchParams} />
    </ProtectedPage>
  );
}
