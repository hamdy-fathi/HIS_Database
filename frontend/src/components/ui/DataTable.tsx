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

// Rows arrive one after another, 25ms apart; each row is a "group", so a cell can react to the row's hover.
export function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  highlightedRowKey,
  emptyState = <p className="text-muted">No records found.</p>,
}: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <div className="px-6 py-16 text-center">{emptyState}</div>;
  }

  return (
    // relative: keeps absolutely positioned screen-reader labels inside this scroll box.
    <div className="relative overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn(
                  "border-b border-line bg-surface-2 px-5 py-3 text-xs font-bold tracking-widest whitespace-nowrap text-muted uppercase font-stretch-expanded",
                  column.className,
                )}
              >
                {column.hideHeader ? <span className="sr-only">{column.header}</span> : column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((row, index) => {
            const rowKey = getRowKey(row);
            return (
              <tr
                key={rowKey}
                style={{ animationDelay: `${120 + index * 25}ms` }}
                className={cn(
                  "group relative animate-rise border-b border-line-2 transition-colors duration-150 last:border-b-0", // relative: a row-wide link can cover it
                  rowKey === highlightedRowKey ? "animate-flash bg-primary-soft" : "hover:bg-row-hover",
                )}
              >
                {columns.map((column) => (
                  <td key={column.header} className={cn("px-5 py-3 align-middle text-ink-2", column.className)}>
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
