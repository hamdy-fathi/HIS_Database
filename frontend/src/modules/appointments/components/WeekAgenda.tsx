import Link from "next/link";
import { cn } from "@/lib/cn";
import { formatWeekdayDate, getHospitalDate, getHospitalTime } from "@/lib/dates";
import { AppointmentStatusTag } from "@/modules/appointments/components/AppointmentStatusTag";
import { CalendarSyncTag } from "@/modules/appointments/components/CalendarSyncTag";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import type { Appointment } from "@/modules/appointments/types";

type WeekAgendaProps = {
  days: string[];
  appointments: Appointment[];
  today: string;
};

// The same week as a list, for screens too narrow for seven columns.
export function WeekAgenda({ days, appointments, today }: WeekAgendaProps) {
  return (
    <ol className="flex flex-col gap-5 lg:hidden">
      {days.map((day) => {
        const visits = appointments.filter((visit) => visit.status !== "cancelled" && getHospitalDate(visit.scheduledAt) === day);
        return (
          <li key={day}>
            <h3 className={cn("rounded-[4px] px-3 py-2 font-display text-lg leading-tight font-semibold", day === today ? "bg-sign-current text-navy" : "bg-sign text-on-sign")}>
              {formatWeekdayDate(day)}
              {day === today && ", today"}
            </h3>
            {visits.length === 0 ? (
              <p className="px-3 pt-2 text-muted">No visits</p>
            ) : (
              <ul>
                {visits.map((visit) => (
                  <li key={visit.id} className="relative mt-1 flex gap-4 rounded-[4px] bg-zebra px-3 py-2.5 hover:bg-highlight">
                    <p className="w-12 shrink-0 font-display text-lg leading-tight font-bold">{getHospitalTime(visit.scheduledAt)}</p>
                    <div className="flex min-w-0 flex-col gap-1.5 leading-tight">
                      <Link href={getAppointmentUrl(visit.id)} className="font-semibold text-ink no-underline after:absolute after:inset-0 hover:underline">
                        {visit.patient.fullName}
                      </Link>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-base">
                        <AppointmentStatusTag appointment={visit} />
                        <CalendarSyncTag sync={visit.calendarSync} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}
