import { DataTable, type Column } from "@/components/ui/DataTable";
import { PersonPhoto } from "@/components/ui/PersonPhoto";
import { RowLink } from "@/components/ui/RowLink";
import { StatusTag } from "@/components/ui/StatusTag";
import { formatDate, formatDuration } from "@/lib/dates";
import { formatDays } from "@/modules/dialysis/labels";
import type { DialysisSchedule } from "@/modules/dialysis/types";
import { getScheduleUrl } from "@/modules/dialysis/urls";
import { formatDoctorName } from "@/modules/doctors/types";

type SchedulesTableProps = {
  schedules: DialysisSchedule[];
  emptyState: React.ReactNode;
};

const columns: Column<DialysisSchedule>[] = [
  {
    header: "Patient",
    cell: (schedule) => (
      <div className="flex items-center gap-3.5">
        <PersonPhoto photoUrl={schedule.patient.photoUrl} name={schedule.patient.fullName} className="max-sm:hidden" />
        <div className="leading-tight">
          <RowLink href={getScheduleUrl(schedule.id)}>
            {schedule.patient.fullName}
          </RowLink>
          <p className="text-base text-muted">ID {schedule.patient.id}</p>
        </div>
      </div>
    ),
  },
  {
    header: "Days",
    cell: (schedule) => (
      <div className="leading-tight">
        {formatDays(schedule.days)}
        <p className="text-base text-muted">
          {schedule.startTime}, {formatDuration(schedule.durationMinutes)}
        </p>
      </div>
    ),
  },
  { header: "Doctor", className: "hidden lg:table-cell", cell: (schedule) => formatDoctorName(schedule.doctor) },
  {
    header: "Dates",
    className: "hidden whitespace-nowrap md:table-cell",
    cell: (schedule) => (
      <div className="leading-tight">
        From {formatDate(schedule.startDate)}
        <p className="text-base text-muted">{schedule.endDate ? `Until ${formatDate(schedule.endDate)}` : "No end planned"}</p>
      </div>
    ),
  },
  {
    header: "Status",
    className: "hidden sm:table-cell",
    cell: (schedule) => <StatusTag tone={schedule.isActive ? "done" : "stopped"}>{schedule.isActive ? "Active" : "Ended"}</StatusTag>,
  },
];

export function SchedulesTable({ schedules, emptyState }: SchedulesTableProps) {
  return <DataTable columns={columns} rows={schedules} getRowKey={(schedule) => String(schedule.id)} emptyState={emptyState} />;
}
