import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type PaginationProps = {
  page: number;
  totalPages: number;
  totalItems: number;
  firstIndex: number; // 1-based position of the first item on this page
  shownCount: number; // how many items this page shows
  getHref: (page: number) => string; // the same list, on another page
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

const cellClasses = "flex h-11 items-center justify-center gap-1 rounded-[4px] font-semibold no-underline transition-colors";
const stepClasses = cn(cellClasses, "px-3.5 text-ink hover:bg-zebra");
const disabledStepClasses = cn(cellClasses, "px-3.5 text-muted");

export function Pagination({ page, totalPages, totalItems, firstIndex, shownCount, getHref }: PaginationProps) {
  if (totalItems === 0) return null;

  const lastIndex = firstIndex + shownCount - 1;

  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-muted">
        Showing {firstIndex}–{lastIndex} of {totalItems}
      </p>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-1">
          {page > 1 ? (
            <Link href={getHref(page - 1)} className={stepClasses}>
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
              <span key={`gap-${index}`} className="px-1 text-muted">
                …
              </span>
            ) : (
              <Link
                key={item}
                href={getHref(item)}
                aria-current={item === page ? "page" : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  cellClasses,
                  "w-11 font-display",
                  item === page ? "keyline bg-sign-current font-bold text-navy" : "text-ink hover:bg-zebra",
                )}
              >
                {item}
              </Link>
            ),
          )}

          {page < totalPages ? (
            <Link href={getHref(page + 1)} className={stepClasses}>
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
