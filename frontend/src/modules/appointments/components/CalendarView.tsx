import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { addDays, getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getDoctorAppointments } from "@/modules/appointments/api";
import { parseWeek } from "@/modules/appointments/calendar-url";
import { CalendarControls } from "@/modules/appointments/components/CalendarControls";
import { CalendarSyncPanel } from "@/modules/appointments/components/CalendarSyncPanel";
import { WeekAgenda } from "@/modules/appointments/components/WeekAgenda";
import { WeekGrid } from "@/modules/appointments/components/WeekGrid";
import { getCurrentUser } from "@/modules/auth/api";
import { getDoctorCalendarId, getDoctors } from "@/modules/doctors/api";
import { formatDoctorName } from "@/modules/doctors/types";

type CalendarViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?doctor= &week=
};

// One doctor's week, Saturday to Friday. Doctors start on their own; others on the first doctor.
export async function CalendarView({ searchParams }: CalendarViewProps) {
  const params = await searchParams;
  const [user, doctors] = await Promise.all([getCurrentUser(), getDoctors()]);
  const defaultId = user?.role === "doctor" ? user.id : doctors[0]?.id;
  const doctorId = params.doctor === undefined ? defaultId : parseId(params.doctor);
  const doctor = doctors.find((candidate) => candidate.id === doctorId);
  if (!doctor) notFound();

  const today = getHospitalDate(new Date());
  const weekStart = parseWeek(params.week, today);
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const [appointments, calendarId] = await Promise.all([
    getDoctorAppointments(doctor.id, days[0], days[6]),
    getDoctorCalendarId(doctor.id),
  ]);

  return (
    <>
      <PageHeader title="Calendar" description={`${formatDoctorName(doctor)}, ${doctor.specialty.toLowerCase()}`} />
      <CalendarControls doctors={doctors} doctorId={doctor.id} weekStart={weekStart} today={today} />
      <div key={`${doctor.id}-${weekStart}`} className="animate-fade">
        <WeekGrid days={days} appointments={appointments} today={today} />
        <WeekAgenda days={days} appointments={appointments} today={today} />
      </div>
      <CalendarSyncPanel calendarId={calendarId} appointments={appointments} />
    </>
  );
}
