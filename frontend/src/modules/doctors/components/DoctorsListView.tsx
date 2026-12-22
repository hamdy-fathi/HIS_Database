import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchForm } from "@/components/ui/SearchForm";
import { matchesWords } from "@/lib/search";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getDoctors } from "@/modules/doctors/api";
import { DoctorPortrait } from "@/modules/doctors/components/DoctorPortrait";
import { formatDoctorName } from "@/modules/doctors/types";
import { parseQuery } from "@/modules/patients/list-url";
import { AccountTabs } from "@/modules/staff/components/AccountTabs";

type DoctorsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?q=
};

// The doctors' corridor: everyone in their own doorway. A click on a door opens the profile.
export async function DoctorsListView({ searchParams }: DoctorsListViewProps) {
  const query = parseQuery((await searchParams).q);
  const [user, doctors] = await Promise.all([getCurrentUser(), getDoctors()]);
  const isAdmin = can(user, "manageAccounts");
  const shown = doctors.filter((doctor) => matchesWords(`${doctor.fullName} ${doctor.specialty}`, query));
  const search = <SearchForm isInline action="/doctors" label="Name or specialty" query={query} />;

  return (
    <>
      <PageHeader
        title="Doctors"
        description={query ? `${shown.length} found for “${query}”.` : `${doctors.length} in the department.`}
        actions={
          isAdmin ? (
            <Link href="/doctors/new" className={getButtonClasses()}>
              Add doctor
            </Link>
          ) : (
            search
          )
        }
      />
      {isAdmin && <AccountTabs current="doctors">{search}</AccountTabs>}
      {shown.length === 0 && (
        <div className="py-14">
          <NoResultsPanel query={query} hint="Check the spelling, or try one part of the name." showAllHref="/doctors" />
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
            <p className="text-base text-balance text-muted">
              {doctor.specialty}
              {doctor.isManager && ", head of the department"}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
