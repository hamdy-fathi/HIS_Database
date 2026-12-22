import { io } from "next/cache";
import { forbidden, notFound } from "next/navigation";
import { PageColumns } from "@/components/ui/PageColumns";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { bookFollowUpAction } from "@/modules/appointments/actions";
import { getAppointmentById, MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { VisitSummary } from "@/modules/appointments/components/VisitSummary";
import { VisitTimeForm } from "@/modules/appointments/components/VisitTimeForm";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import { getCurrentUser } from "@/modules/auth/api";

type FollowUpViewProps = {
  params: Promise<{ id: string }>;
};

// The doctor books the next visit of one of their completed visits, in one of their own free times.
export async function FollowUpView({ params }: FollowUpViewProps) {
  const appointmentId = parseId((await params).id);
  const [user, appointment] = await Promise.all([getCurrentUser(), appointmentId ? getAppointmentById(appointmentId) : null]);
  if (!appointment || appointment.status !== "completed" || !appointment.patient) notFound();
  if (appointment.doctor.id !== user?.id) forbidden();
  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());

  return (
    <>
      <PageHeader backLink={{ href: getAppointmentUrl(appointment.id), label: "Back to the visit" }} title="Book follow-up" />
      <PageColumns aside={<VisitSummary appointment={appointment} title="Follows the visit of" />}>
        <VisitTimeForm
          action={bookFollowUpAction.bind(null, appointment.id)}
          doctorId={appointment.doctor.id}
          today={today}
          lastDay={addDays(today, MAX_BOOKING_DAYS_AHEAD)}
          withNotes
          submitLabel="Book follow-up"
          pendingLabel="Booking…"
          purpose="to book this follow-up"
          cancelHref={getAppointmentUrl(appointment.id)}
          cancelLabel="Cancel"
        />
      </PageColumns>
    </>
  );
}
