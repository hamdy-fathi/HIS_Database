import Link from "next/link";
import { getButtonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { getPatientsListUrl } from "@/modules/patients/list-url";

type PatientsPaginationProps = {
  page: number;
  totalPages: number;
  totalPatients: number;
  firstIndex: number; // 1-based position of the first patient on this page
  shownCount: number; // how many patients this page shows
  query: string;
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

const stepClasses = getButtonClasses({ variant: "secondary", size: "small" });
const disabledStepClasses = cn(stepClasses, "pointer-events-none opacity-40");

export function PatientsPagination({
  page,
  totalPages,
  totalPatients,
  firstIndex,
  shownCount,
  query,
}: PatientsPaginationProps) {
  if (totalPatients === 0) return null;

  const lastIndex = firstIndex + shownCount - 1;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3"
    >
      <p className="text-sm text-slate-600">
        Showing <span className="font-semibold text-slate-900">{firstIndex}–{lastIndex}</span> of{" "}
        <span className="font-semibold text-slate-900">{totalPatients}</span>
      </p>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          {page > 1 ? (
            <Link href={getPatientsListUrl({ page: page - 1, query })} className={stepClasses}>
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
              <span key={`gap-${index}`} className="px-1 text-slate-400">
                …
              </span>
            ) : (
              <Link
                key={item}
                href={getPatientsListUrl({ page: item, query })}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg text-sm font-semibold no-underline transition-colors",
                  item === page ? "bg-primary-600 text-white shadow-sm" : "text-slate-700 hover:bg-primary-50",
                )}
              >
                {item}
              </Link>
            ),
          )}

          {page < totalPages ? (
            <Link href={getPatientsListUrl({ page: page + 1, query })} className={stepClasses}>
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
