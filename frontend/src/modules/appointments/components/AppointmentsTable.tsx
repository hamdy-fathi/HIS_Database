import { DataTable, type Column } from "@/components/ui/DataTable";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { RowLink } from "@/components/ui/RowLink";
import { formatWeekdayDate, getHospitalDate, getHospitalTime } from "@/lib/dates";
import { AppointmentStatusTag } from "@/modules/appointments/components/AppointmentStatusTag";
import { TYPE_LABELS } from "@/modules/appointments/labels";
import { getAppointmentUrl } from "@/modules/appointments/list-url";
import type { Appointment } from "@/modules/appointments/types";
import { formatDoctorName } from "@/modules/doctors/types";

type AppointmentsTableProps = {
  appointments: Appointment[];
  today: string; // today's rows say "Today" instead of the date
  hideDoctor?: boolean; // on a doctor's own list every visit is theirs
  emptyState: React.ReactNode;
};

const DELETED_PATIENT = "Deleted patient record";

// One row per visit. A click anywhere on the row opens it.
export function AppointmentsTable({ appointments, today, hideDoctor = false, emptyState }: AppointmentsTableProps) {
  const columns: Column<Appointment>[] = [
    {
      header: "When",
      className: "w-px whitespace-nowrap",
      cell: (visit) => {
        const date = getHospitalDate(visit.scheduledAt);
        return (
          <div className="leading-tight">
            <p className="font-display text-xl font-bold">{getHospitalTime(visit.scheduledAt)}</p>
            <p className="text-base text-muted">{date === today ? "Today" : formatWeekdayDate(date)}</p>
          </div>
        );
      },
    },
    {
      header: "Patient",
      cell: (visit) => {
        const name = visit.patient?.fullName ?? DELETED_PATIENT;
        const idText = visit.patient ? `ID ${visit.patient.id}` : "No record";
        return (
          <div className="flex items-center gap-3.5">
            <PersonPhoto photoUrl={visit.patient?.photoUrl ?? null} name={name} className="max-sm:hidden" />
            <div className="leading-tight">
              <RowLink href={getAppointmentUrl(visit.id)}>{name}</RowLink>
              <p className="text-base text-muted max-md:hidden">
                {TYPE_LABELS[visit.type]}, {idText}
              </p>
              <p className="text-base text-muted md:hidden">
                {TYPE_LABELS[visit.type]}, {hideDoctor ? idText : formatDoctorName(visit.doctor)}
              </p>
              <div className="mt-1 sm:hidden">
                <AppointmentStatusTag appointment={visit} />
              </div>
            </div>
          </div>
        );
      },
    },
    {
      header: "Doctor",
      className: "hidden md:table-cell",
      cell: (visit) => formatDoctorName(visit.doctor),
    },
    {
      header: "Status",
      className: "hidden sm:table-cell",
      cell: (visit) => <AppointmentStatusTag appointment={visit} />,
    },
  ];

  return (
    <DataTable
      columns={hideDoctor ? columns.filter((column) => column.header !== "Doctor") : columns}
      rows={appointments}
      getRowKey={(visit) => String(visit.id)}
      emptyState={emptyState}
    />
  );
}
