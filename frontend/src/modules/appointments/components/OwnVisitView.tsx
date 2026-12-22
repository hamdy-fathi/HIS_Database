import { io } from "next/cache";
import { notFound } from "next/navigation";
import { PageColumns } from "@/components/ui/PageColumns";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { rescheduleAppointmentAction } from "@/modules/appointments/actions";
import { getUpcomingVisits, MAX_BOOKING_DAYS_AHEAD } from "@/modules/appointments/api";
import { OwnVisitForm } from "@/modules/appointments/components/OwnVisitForm";
import { VisitSummary } from "@/modules/appointments/components/VisitSummary";
import { VisitTimeForm } from "@/modules/appointments/components/VisitTimeForm";
import { getDoctors } from "@/modules/doctors/api";

type OwnVisitViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?doctor= from a profile, ?move= to move a visit
};

// A patient books their own visit, or moves one of their booked visits to another free time.
// All it is given of other people's visits is which times are left.
export async function OwnVisitView({ searchParams }: OwnVisitViewProps) {
  const params = await searchParams;
  const moveId = parseId(params.move);
  const [doctors, visits] = await Promise.all([moveId ? [] : getDoctors(), moveId ? getUpcomingVisits() : []]);
  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());
  const lastDay = addDays(today, MAX_BOOKING_DAYS_AHEAD);

  if (moveId) {
    const visit = visits.find(({ id }) => id === moveId); // only among their own
    if (!visit || visit.scheduledAt <= new Date().toISOString()) notFound();
    return (
      <>
        <PageHeader backLink={{ href: "/my-record", label: "Back to my record" }} title="Move visit" />
        <PageColumns aside={<VisitSummary appointment={visit} title="Now booked for" />}>
          <VisitTimeForm
            action={rescheduleAppointmentAction.bind(null, visit.id)}
            doctorId={visit.doctor.id}
            today={today}
            lastDay={lastDay}
            submitLabel="Move visit"
            pendingLabel="Moving…"
            purpose="to move this visit"
            cancelHref="/my-record"
            cancelLabel="Keep the old time"
          />
        </PageColumns>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Book visit" description="A consultation of 30 minutes. Your doctor books any follow-up." />
      <OwnVisitForm doctors={doctors} initialDoctorId={parseId(params.doctor)} today={today} lastDay={lastDay} />
    </>
  );
}
