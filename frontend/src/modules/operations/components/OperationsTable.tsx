import { DataTable, type Column } from "@/components/ui/DataTable";
import { RowLink } from "@/components/ui/RowLink";
import { formatWeekdayDate, getHospitalDate, getHospitalTime } from "@/lib/dates";
import { formatDoctorName } from "@/modules/doctors/types";
import { OperationStatusTag } from "@/modules/operations/components/OperationStatusTag";
import type { Operation } from "@/modules/operations/types";
import { getOperationUrl } from "@/modules/operations/urls";

type OperationsTableProps = {
  operations: Operation[];
  emptyState: React.ReactNode;
};

const columns: Column<Operation>[] = [
  {
    header: "When",
    className: "w-px whitespace-nowrap",
    cell: (operation) => (
      <div className="leading-tight">
        <p className="font-display text-xl font-bold">{getHospitalTime(operation.scheduledAt)}</p>
        <p className="text-base text-muted">{formatWeekdayDate(getHospitalDate(operation.scheduledAt))}</p>
      </div>
    ),
  },
  {
    header: "Operation",
    cell: (operation) => (
      <div className="leading-tight">
        <RowLink href={getOperationUrl(operation.id, operation.patient.id)}>
          {operation.name}
        </RowLink>
        <p className="text-base text-muted">
          {operation.patient.fullName}, ID {operation.patient.id}
        </p>
      </div>
    ),
  },
  {
    header: "Team",
    className: "hidden md:table-cell",
    cell: ({ team }) => (
      <div className="leading-tight">
        {formatDoctorName(team[0].doctor)}
        <p className="text-base text-muted">
          {team[0].role}
          {team.length > 1 && `, with ${team.length - 1} more`}
        </p>
      </div>
    ),
  },
  { header: "Status", className: "hidden sm:table-cell", cell: (operation) => <OperationStatusTag operation={operation} /> },
];

export function OperationsTable({ operations, emptyState }: OperationsTableProps) {
  return <DataTable columns={columns} rows={operations} getRowKey={(operation) => String(operation.id)} emptyState={emptyState} />;
}
