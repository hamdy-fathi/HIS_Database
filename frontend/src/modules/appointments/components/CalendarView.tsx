import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Doors } from "@/components/illustrations/Doors";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatePanel } from "@/components/ui/StatePanel";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getDoctorAppointments } from "@/modules/appointments/api";
import { parseWeek } from "@/modules/appointments/calendar-url";
import { CalendarControls } from "@/modules/appointments/components/CalendarControls";
import { WeekAgenda } from "@/modules/appointments/components/WeekAgenda";
import { WeekGrid } from "@/modules/appointments/components/WeekGrid";
import { getCurrentUser } from "@/modules/auth/api";
import { getDoctors } from "@/modules/doctors/api";
import { formatDoctorName } from "@/modules/doctors/types";

type CalendarViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?doctor= &week=
};

// One doctor's week, Saturday to Friday. A doctor sees their own; reception and the admin choose
// whose, starting on the first doctor.
export async function CalendarView({ searchParams }: CalendarViewProps) {
  const params = await searchParams;
  const [user, doctors] = await Promise.all([getCurrentUser(), getDoctors()]);
  const isDoctor = user?.role === "doctor";
  if (!isDoctor && doctors.length === 0) {
    return (
      <>
        <PageHeader title="Calendar" />
        <StatePanel
          className="mx-auto mt-6 max-w-xl"
          picture={
            <svg viewBox="-80 -176 160 180" aria-hidden="true" className="h-32 w-auto">
              <Doors x={0} floor={0} width={110} height={160} />
            </svg>
          }
          title="No doctors yet"
          description="A calendar shows one doctor's week. Once the admin adds a doctor, their visits appear here."
        />
      </>
    );
  }
  const doctorId = isDoctor ? user.id : (parseId(params.doctor) ?? doctors[0]?.id);
  const doctor = doctors.find((candidate) => candidate.id === doctorId);
  if (!doctor) notFound();

  await io(); // "now" belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());
  const weekStart = parseWeek(params.week, today);
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const appointments = await getDoctorAppointments(doctor.id, days[0], days[6]);
  const visitCount = appointments.filter((visit) => visit.status !== "cancelled").length;

  return (
    <>
      <PageHeader
        title={isDoctor ? "My calendar" : "Calendar"}
        description={`${formatDoctorName(doctor)}, ${doctor.specialty.toLowerCase()}. ${visitCount} ${visitCount === 1 ? "visit" : "visits"} this week.`}
      />
      <CalendarControls doctors={isDoctor ? null : doctors} doctorId={doctor.id} weekStart={weekStart} today={today} />
      <div key={`${doctor.id}-${weekStart}`} className="animate-fade">
        <WeekGrid days={days} appointments={appointments} today={today} />
        <WeekAgenda days={days} appointments={appointments} today={today} />
      </div>
    </>
  );
}
