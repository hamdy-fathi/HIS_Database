import { DataTable, type Column } from "@/components/ui/DataTable";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { RowLink } from "@/components/ui/RowLink";
import { formatDoctorName, type Doctor } from "@/modules/doctors/types";

type DoctorsTableProps = {
  doctors: Doctor[];
  emptyState: React.ReactNode;
};

const columns: Column<Doctor>[] = [
  {
    header: "Doctor",
    cell: (doctor) => (
      <div className="flex items-center gap-3.5">
        <PersonPhoto photoUrl={doctor.photoUrl} name={doctor.fullName} />
        <div className="leading-tight">
          <RowLink href={`/doctors/${doctor.id}`}>{formatDoctorName(doctor)}</RowLink>
          <p className="text-base text-muted">{doctor.specialty}</p>
        </div>
      </div>
    ),
  },
  {
    header: "About",
    className: "hidden md:table-cell",
    cell: (doctor) => <p className="line-clamp-2 max-w-2xl text-muted">{doctor.bio ?? "No bio yet."}</p>,
  },
];

// One row per doctor: photo, name and specialty, and their bio. A click anywhere on the row opens
// the profile (where the admin edits them).
export function DoctorsTable({ doctors, emptyState }: DoctorsTableProps) {
  return <DataTable columns={columns} rows={doctors} getRowKey={(doctor) => String(doctor.id)} emptyState={emptyState} />;
}
