import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchForm } from "@/components/ui/SearchForm";
import { matchesWords } from "@/lib/search";
import { getCurrentUser } from "@/modules/auth/api";
import { can } from "@/modules/auth/permissions";
import { getDoctors } from "@/modules/doctors/api";
import { DoctorsTable } from "@/modules/doctors/components/DoctorsTable";
import { parseQuery } from "@/modules/patients/list-url";

type DoctorsListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?q=
};

// The doctors as a table, like the patients. The API can't search, so the search filters the whole
// list here (one department: a few dozen).
export async function DoctorsListView({ searchParams }: DoctorsListViewProps) {
  const { q } = await searchParams;
  const query = parseQuery(q);
  const [user, doctors] = await Promise.all([getCurrentUser(), getDoctors()]);
  const shown = doctors.filter((doctor) => matchesWords(`${doctor.fullName} ${doctor.specialty}`, query));

  return (
    <>
      <PageHeader
        title="Doctors"
        description={query ? `${shown.length} found for “${query}”.` : `${doctors.length} in the department.`}
        actions={
          can(user, "manageAccounts") && (
            <Link href="/doctors/new" className={getButtonClasses()}>
              Add doctor
            </Link>
          )
        }
      />

      <SearchForm action="/doctors" label="Name or specialty" query={query} />

      <div className="animate-rise [animation-delay:60ms]">
        <DoctorsTable
          doctors={shown}
          emptyState={
            query ? (
              <NoResultsPanel query={query} hint="Check the spelling, or try one part of the name." showAllHref="/doctors" />
            ) : (
              <p className="py-14 text-center text-xl text-muted">No doctors have been added yet.</p>
            )
          }
        />
      </div>
    </>
  );
}
