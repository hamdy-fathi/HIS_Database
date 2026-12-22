import { io } from "next/cache";
import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { getHospitalDate } from "@/lib/dates";
import { getAppointments } from "@/modules/appointments/api";
import { AppointmentFilterBar } from "@/modules/appointments/components/AppointmentFilterBar";
import { AppointmentsEmptyState } from "@/modules/appointments/components/AppointmentsEmptyState";
import { AppointmentsTable } from "@/modules/appointments/components/AppointmentsTable";
import { getAppointmentsUrl, getBookingUrl, parseAppointmentFilters } from "@/modules/appointments/list-url";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getDoctors } from "@/modules/doctors/api";
import { parsePage } from "@/modules/patients/list-url";

type AppointmentsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// The whole appointments list. It reads the URL (filters, page), so the page renders it inside
// <Suspense>. A doctor gets only their own visits, so their list has no doctor filter.
export async function AppointmentsListView({ searchParams }: AppointmentsListViewProps) {
  const params = await searchParams;
  const user = await getCurrentUser();
  const filters = parseAppointmentFilters(params, user?.role === "doctor" ? user.id : null);
  const isDoctor = user?.role === "doctor";
  const [result, doctors] = await Promise.all([
    getAppointments({ ...filters, page: parsePage(params.page) }),
    isDoctor ? [] : getDoctors(),
  ]);

  await io(); // "now" belongs to this request, not to a prerender
  return (
    <>
      <PageHeader
        title="Appointments"
        description={`${result.total} ${result.total === 1 ? "visit" : "visits"} match.`}
        actions={
          can(user, "bookAppointments") && (
            <Link href={getBookingUrl()} className={getButtonClasses()}>
              Book visit
            </Link>
          )
        }
      />
      <AppointmentFilterBar filters={filters} doctors={isDoctor ? null : doctors} />
      <div className="animate-rise [animation-delay:60ms]">
        <AppointmentsTable
          appointments={result.appointments}
          today={getHospitalDate(new Date())}
          hideDoctor={isDoctor}
          emptyState={<AppointmentsEmptyState />}
        />
        <Pagination
          page={result.page}
          totalPages={result.totalPages}
          totalItems={result.total}
          firstIndex={result.firstIndex}
          shownCount={result.appointments.length}
          getHref={(page) => getAppointmentsUrl(filters, page)}
        />
      </div>
    </>
  );
}
