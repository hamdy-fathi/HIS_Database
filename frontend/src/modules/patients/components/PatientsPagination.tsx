import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { getPatientsListUrl } from "@/modules/patients/list-url";

type PatientsPaginationProps = {
  page: number;
  totalPages: number;
  totalPatients: number;
  firstIndex: number; // 1-based position of the first patient on this page
  shownCount: number; // how many patients this page shows
};

// Page numbers to show: always the first, last, current and its neighbours; gaps become "…".
function getVisiblePages(page: number, totalPages: number): (number | "gap")[] {
  const pages: (number | "gap")[] = [];
  for (let candidate = 1; candidate <= totalPages; candidate++) {
    const isNearCurrent = Math.abs(candidate - page) <= 1;
    if (candidate === 1 || candidate === totalPages || isNearCurrent) pages.push(candidate);
    else if (pages.at(-1) !== "gap") pages.push("gap");
  }
  return pages;
}

const cellClasses = "flex h-10 items-center justify-center gap-1 rounded-[10px] text-sm font-semibold no-underline transition-colors";
const stepClasses = cn(cellClasses, "px-3 text-ink-2 hover:bg-ghost-hover hover:text-ink");
const disabledStepClasses = cn(cellClasses, "px-3 text-faint");

export function PatientsPagination({
  page,
  totalPages,
  totalPatients,
  firstIndex,
  shownCount,
}: PatientsPaginationProps) {
  if (totalPatients === 0) return null;

  const lastIndex = firstIndex + shownCount - 1;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3.5"
    >
      <p className="text-sm text-muted">
        Showing {firstIndex}–{lastIndex} of {totalPatients}
      </p>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-1 rounded-[14px] border border-line-2 bg-surface-2 p-1">
          {page > 1 ? (
            <Link href={getPatientsListUrl({ page: page - 1 })} className={stepClasses}>
              <Icon name="chevronLeft" className="size-4" />
              Previous
            </Link>
          ) : (
            <span aria-disabled="true" className={disabledStepClasses}>
              <Icon name="chevronLeft" className="size-4" />
              Previous
            </span>
          )}

          {getVisiblePages(page, totalPages).map((item, index) =>
            item === "gap" ? (
              <span key={`gap-${index}`} className="px-1 text-faint">
                …
              </span>
            ) : (
              <Link
                key={item}
                href={getPatientsListUrl({ page: item })}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  cellClasses,
                  "w-10 font-stretch-expanded",
                  item === page ? "bg-primary font-extrabold text-on-primary" : "font-bold text-ink-2 hover:bg-ghost-hover",
                )}
              >
                {item}
              </Link>
            ),
          )}

          {page < totalPages ? (
            <Link href={getPatientsListUrl({ page: page + 1 })} className={stepClasses}>
              Next
              <Icon name="chevronRight" className="size-4" />
            </Link>
          ) : (
            <span aria-disabled="true" className={disabledStepClasses}>
              Next
              <Icon name="chevronRight" className="size-4" />
            </span>
          )}
        </div>
      )}
    </nav>
  );
}
