import { io } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getButtonClasses } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusToast } from "@/components/ui/StatusToast";
import { getHospitalDate } from "@/lib/dates";
import { parseId } from "@/lib/form-data";
import { getAppointments, getFreeDays } from "@/modules/appointments/api";
import { AppointmentsTable } from "@/modules/appointments/components/AppointmentsTable";
import { FreeTimesList } from "@/modules/appointments/components/FreeTimesList";
import { getAppointmentsUrl, getBookingUrl } from "@/modules/appointments/list-url";
import type { AppointmentFilters } from "@/modules/appointments/types";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getDoctorById } from "@/modules/doctors/api";
import { DoctorPortrait } from "@/modules/doctors/components/DoctorPortrait";
import { formatDoctorName } from "@/modules/doctors/types";

type DoctorProfileViewProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?done= after an action
};

const VISITS_SHOWN = 6;
const FREE_DAYS_SHOWN = 7; // one week from today

const DONE_MESSAGES: Record<string, string> = {
  added: "Doctor added. They can sign in now.",
  saved: "Changes saved.",
};

// Who a doctor is and when they are free, for everyone signed in. Their visits, with the patients'
// names, are only for the department's own people.
export async function DoctorProfileView({ params, searchParams }: DoctorProfileViewProps) {
  const [{ id }, { done }] = await Promise.all([params, searchParams]);
  const doctorId = parseId(id);
  const doctor = doctorId ? await getDoctorById(doctorId) : null;
  if (!doctor) notFound();

  const user = await getCurrentUser();
  const filters: AppointmentFilters = { period: "upcoming", status: "booked", doctorId: doctor.id, query: "" };
  await io(); // today belongs to this request, not to a prerender
  const today = getHospitalDate(new Date());
  const [availability, visits] = await Promise.all([
    getFreeDays(doctor.id, today, FREE_DAYS_SHOWN),
    can(user, "viewAppointments") ? getAppointments({ ...filters, page: 1 }) : null,
  ]);
  const message = DONE_MESSAGES[String(done)];

  return (
    <>
      <PageHeader
        backLink={{ href: "/doctors", label: "Back to doctors" }}
        title={formatDoctorName(doctor)}
        actions={
          <div className="flex flex-wrap gap-3">
            {can(user, "bookAppointments") && (
              <Link href={getBookingUrl({ doctorId: doctor.id })} className={getButtonClasses()}>
                Book visit
              </Link>
            )}
            {can(user, "bookOwnVisit") && (
              <Link href={`/book-visit?doctor=${doctor.id}`} className={getButtonClasses()}>
                Book visit
              </Link>
            )}
            {can(user, "editOwnDoctorProfile") && user?.id === doctor.id && (
              <Link href="/my-profile" className={getButtonClasses({ variant: "quiet" })}>
                Edit my profile
              </Link>
            )}
            {can(user, "manageAccounts") && (
              <Link href={`/doctors/${doctor.id}/edit`} className={getButtonClasses({ variant: "quiet" })}>
                Edit doctor
              </Link>
            )}
          </div>
        }
      />
      <div className="grid animate-rise items-start gap-x-[5%] gap-y-10 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
        <DoctorPortrait doctor={doctor} className="w-full max-w-72 max-md:max-w-52" />
        <div className="flex min-w-0 flex-col gap-10">
          <section aria-label="About">
            <p className="font-display text-2xl font-bold">{doctor.specialty}</p>
            <p className="mt-2 max-w-[60ch] whitespace-pre-line">{doctor.bio ?? "No bio yet."}</p>
          </section>
          <section aria-labelledby="free-title">
            <h2 id="free-title" className="font-display text-3xl font-bold">
              Free times
            </h2>
            <p className="mt-1 text-base text-muted">
              Half hours with no visit booked, in clinic hours.
            </p>
            <div className="mt-3">
              <FreeTimesList days={availability} />
            </div>
          </section>
        </div>
      </div>
      {visits && (
        <section aria-labelledby="visits-title" className="mt-12">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="visits-title" className="font-display text-3xl font-bold">
              Upcoming visits
            </h2>
            {visits.total > VISITS_SHOWN && (
              <Link href={getAppointmentsUrl(filters)} className="py-2 font-semibold text-ink underline">
                All {visits.total} upcoming visits
              </Link>
            )}
          </div>
          <AppointmentsTable
            appointments={visits.appointments.slice(0, VISITS_SHOWN)}
            today={today}
            hideDoctor
            emptyState={<p className="text-muted">No visits are booked.</p>}
          />
        </section>
      )}
      {message && <StatusToast dismissHref={`/doctors/${doctor.id}`}>{message}</StatusToast>}
    </>
  );
}
