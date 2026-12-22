import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchForm } from "@/components/ui/SearchForm";
import { StatusToast } from "@/components/ui/StatusToast";
import { matchesWords } from "@/lib/search";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getDoctors } from "@/modules/doctors/api";
import { DoctorPortrait } from "@/modules/doctors/components/DoctorPortrait";
import { formatDoctorName } from "@/modules/doctors/types";
import { parseQuery } from "@/modules/patients/list-url";
import { AccountTabs } from "@/modules/staff/components/AccountTabs";

type DoctorsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?q= &done=
};

// On the real API there is no staff list, so a new staff account is announced here.
const DONE_MESSAGES: Record<string, string> = {
  "staff-added": "Staff account added. They can sign in now.",
};

// The doctors' corridor: everyone in their own doorway. A click on a door opens the profile.
// The API can't search, so the search filters the whole list here (one department: a few dozen).
export async function DoctorsListView({ searchParams }: DoctorsListViewProps) {
  const { q, done } = await searchParams;
  const query = parseQuery(q);
  const [user, doctors] = await Promise.all([getCurrentUser(), getDoctors()]);
  const canAddAccounts = can(user, "manageAccounts");
  const shown = doctors.filter((doctor) => matchesWords(`${doctor.fullName} ${doctor.specialty}`, query));
  const search = <SearchForm isInline action="/doctors" label="Name or specialty" query={query} />;
  const message = DONE_MESSAGES[String(done)];

  return (
    <>
      <PageHeader
        title="Doctors"
        description={query ? `${shown.length} found for “${query}”.` : `${doctors.length} in the department.`}
        actions={
          canAddAccounts ? (
            <div className="flex flex-wrap gap-3">
              <Link href="/doctors/new" className={getButtonClasses()}>
                Add doctor
              </Link>
              <Link href="/staff/new" className={getButtonClasses({ variant: "quiet" })}>
                Add staff account
              </Link>
            </div>
          ) : (
            search
          )
        }
      />
      {/* The admin's buttons take the header, so their search moves to the row below it. */}
      {can(user, "viewStaffList") ? (
        <AccountTabs current="doctors">{search}</AccountTabs>
      ) : (
        canAddAccounts && <div className="mb-5 flex justify-end border-b-2 border-field-line pb-4">{search}</div>
      )}
      {shown.length === 0 && (
        <div className="py-14">
          {query ? (
            <NoResultsPanel query={query} hint="Check the spelling, or try one part of the name." showAllHref="/doctors" />
          ) : (
            <p className="text-center text-xl text-muted">No doctors have been added yet.</p>
          )}
        </div>
      )}
      <ul className="mt-8 flex animate-rise flex-wrap justify-center gap-x-[4%] gap-y-10">
        {shown.map((doctor) => (
          <li key={doctor.id} className="relative flex w-[47.9%] flex-col items-center gap-1 text-center lg:w-[21.9%] xl:w-[16.7%]">
            <DoctorPortrait doctor={doctor} className="mb-2 w-full max-w-56" />
            <Link
              href={`/doctors/${doctor.id}`}
              className="font-display text-xl leading-tight font-bold text-balance text-ink no-underline after:absolute after:inset-0 after:rounded-[4px] hover:underline focus-visible:outline-none focus-visible:after:outline-4 focus-visible:after:outline-sun sm:text-2xl"
            >
              {formatDoctorName(doctor)}
            </Link>
            <p className="text-base text-balance text-muted">{doctor.specialty}</p>
          </li>
        ))}
      </ul>
      {message && <StatusToast dismissHref="/doctors">{message}</StatusToast>}
    </>
  );
}
