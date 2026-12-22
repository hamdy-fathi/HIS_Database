import { io } from "next/cache";
import { notFound } from "next/navigation";
import { PageColumns } from "@/components/ui/PageColumns";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { rescheduleAppointmentAction } from "@/modules/appointments/actions";
import { getAppointmentById, MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { VisitSummary } from "@/modules/appointments/components/VisitSummary";
import { VisitTimeForm } from "@/modules/appointments/components/VisitTimeForm";
import { getAppointmentUrl } from "@/modules/appointments/list-url";

type RescheduleViewProps = {
  params: Promise<{ id: string }>;
};

// Moves a booked visit to another free time of the same doctor, before it starts.
export async function RescheduleView({ params }: RescheduleViewProps) {
  const appointmentId = parseId((await params).id);
  const appointment = appointmentId ? await getAppointmentById(appointmentId) : null;
  await io(); // "now" belongs to this request, not to a prerender
  if (!appointment || appointment.status !== "booked" || appointment.scheduledAt <= new Date().toISOString()) notFound();
  const today = getHospitalDate(new Date());

  return (
    <>
      <PageHeader backLink={{ href: getAppointmentUrl(appointment.id), label: "Back to the visit" }} title="Reschedule visit" />
      <PageColumns aside={<VisitSummary appointment={appointment} title="Now booked for" />}>
        <VisitTimeForm
          action={rescheduleAppointmentAction.bind(null, appointment.id)}
          doctorId={appointment.doctor.id}
          today={today}
          lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)}
          submitLabel="Move visit"
          pendingLabel="Moving…"
          purpose="to move this visit"
          cancelHref={getAppointmentUrl(appointment.id)}
          cancelLabel="Keep the old time"
        />
      </PageColumns>
    </>
  );
}
