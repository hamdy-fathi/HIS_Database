import { cn } from "@/lib/cn";

// One table for the whole app. Each module only describes its columns:
//   { header: "Name", cell: (patient) => patient.fullName }

export type Column<Row> = {
  header: string;
  cell: (row: Row) => React.ReactNode;
  className?: string; // e.g. "text-right" for an actions column
  hideHeader?: boolean; // the header is read by screen readers but not shown (e.g. a menu column)
};

type DataTableProps<Row> = {
  columns: Column<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
  highlightedRowKey?: string; // e.g. the record that was just saved
  emptyState?: React.ReactNode;
};

export function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  highlightedRowKey,
  emptyState = <p className="text-slate-600">No records found.</p>,
}: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <div className="px-6 py-14 text-center">{emptyState}</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="border-b border-slate-200">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn("px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-slate-600", column.className)}
              >
                {column.hideHeader ? <span className="sr-only">{column.header}</span> : column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 tabular-nums">
          {rows.map((row) => {
            const rowKey = getRowKey(row);
            return (
              <tr
                key={rowKey}
                className={cn(
                  "relative transition-colors duration-300", // relative: a row-wide link can cover it
                  rowKey === highlightedRowKey ? "bg-primary-50" : "hover:bg-slate-50",
                )}
              >
                {columns.map((column) => (
                  <td key={column.header} className={cn("px-4 py-2 align-middle", column.className)}>
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
