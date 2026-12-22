import { cn } from "@/lib/cn";

// One table for the whole app. Each module only describes its columns:
//   { header: "Name", cell: (patient) => patient.fullName }

export type Column<Row> = {
  header: string;
  cell: (row: Row) => React.ReactNode;
  className?: string; // e.g. "text-right" for an actions column
  hideHeader?: boolean; // the header is read by screen readers but not shown (e.g. an actions column)
};

type DataTableProps<Row> = {
  columns: Column<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
  highlightedRowKey?: string; // e.g. the record that was just saved
  emptyState?: React.ReactNode;
};

// Every other row is tinted; the row you point at, and the one just saved, turn mustard.
// Each row carries data-row-key, so a drawing elsewhere on the page can follow the pointer.
export function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  highlightedRowKey,
  emptyState = <p className="text-muted">No records found.</p>,
}: DataTableProps<Row>) {
  if (rows.length === 0) {
    return <div className="px-6 py-14 text-center">{emptyState}</div>;
  }

  return (
    // relative: keeps absolutely positioned screen-reader labels inside this scroll box.
    <div className="relative overflow-x-auto">
      <table className="w-full border-separate border-spacing-y-0.5 text-left">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn("px-3 pb-2 text-base font-semibold whitespace-nowrap text-muted", column.className)}
              >
                {column.hideHeader ? <span className="sr-only">{column.header}</span> : column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const rowKey = getRowKey(row);
            return (
              <tr
                key={rowKey}
                data-row-key={rowKey}
                style={{ animationDelay: `${index * 18}ms` }}
                className={cn(
                  "group relative animate-fade transition-colors duration-150", // relative: a row-wide link can cover it
                  rowKey === highlightedRowKey ? "bg-highlight" : "odd:bg-zebra hover:bg-highlight",
                )}
              >
                {columns.map((column) => (
                  <td
                    key={column.header}
                    className={cn("px-3 py-2.5 align-middle first:rounded-l-[4px] last:rounded-r-[4px]", column.className)}
                  >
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
