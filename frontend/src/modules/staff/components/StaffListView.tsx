import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { NoResultsPanel } from "@/components/ui/NoResultsPanel";
import { PageHeader } from "@/components/ui/PageHeader";
import { RowLink } from "@/components/ui/RowLink";
import { SearchForm } from "@/components/ui/SearchForm";
import { StatusToast } from "@/components/ui/StatusToast";
import { ROLE_LABELS } from "@/modules/auth/types";
import { parseQuery } from "@/modules/patients/list-url";
import { getStaffMembers } from "@/modules/staff/api";
import { AccountTabs } from "@/modules/staff/components/AccountTabs";
import type { StaffMember } from "@/modules/staff/types";

type StaffListViewProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>; // ?q= &done=
};

const DONE_MESSAGES: Record<string, string> = {
  added: "Staff account added. They can sign in now.",
  saved: "Changes saved.",
};

const columns: Column<StaffMember>[] = [
  {
    header: "Name",
    cell: (member) =>
      // An admin is made in the database, so there is nothing to edit here.
      member.role === "staff" ? (
        <RowLink href={`/staff/${member.id}/edit`}>{member.fullName}</RowLink>
      ) : (
        <span className="font-semibold">{member.fullName}</span>
      ),
  },
  { header: "Role", cell: (member) => ROLE_LABELS[member.role] },
  { header: "Email", className: "hidden sm:table-cell", cell: (member) => member.email },
  { header: "Phone", className: "hidden whitespace-nowrap md:table-cell", cell: (member) => member.phone },
];

export async function StaffListView({ searchParams }: StaffListViewProps) {
  const { done, q } = await searchParams;
  const query = parseQuery(q);
  const members = await getStaffMembers(query);
  const message = DONE_MESSAGES[String(done)];

  return (
    <>
      <PageHeader
        title="Staff accounts"
        actions={
          <Link href="/staff/new" className={getButtonClasses()}>
            Add staff account
          </Link>
        }
      />
      <AccountTabs current="staff">
        <SearchForm isInline action="/staff" label="Name, email or phone" query={query} />
      </AccountTabs>
      <DataTable
        columns={columns}
        rows={members}
        getRowKey={(member) => String(member.id)}
        emptyState={<NoResultsPanel query={query} hint="Check the spelling, or look under Doctors." showAllHref="/staff" />}
      />
      {message && <StatusToast dismissHref="/staff">{message}</StatusToast>}
    </>
  );
}
