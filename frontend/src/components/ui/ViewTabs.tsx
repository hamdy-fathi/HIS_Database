import Link from "next/link";
import { cn } from "@/lib/cn";

type ViewTabsProps = {
  label: string; // what the views are of, for screen readers
  views: { label: string; href: string; count?: number }[];
  currentHref: string;
  children?: React.ReactNode; // on the right of the same row, e.g. the list's <SearchForm isInline>
};

// Views of the same page, one of which is shown (e.g. Sessions | Schedules). Real links, so each
// view has its own address and the back button works.
export function ViewTabs({ label, views, currentHref, children }: ViewTabsProps) {
  return (
    <div className="mb-5 flex flex-wrap-reverse items-end justify-between gap-x-8 gap-y-4 border-b-2 border-field-line">
      <nav aria-label={label} className="flex max-w-full gap-1 overflow-x-auto">
        {views.map((view) => {
          const isCurrent = view.href === currentHref;
          return (
            <Link
              key={view.href}
              href={view.href}
              scroll={false}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "flex h-12 shrink-0 items-center gap-2 rounded-t-[4px] px-4 font-semibold no-underline transition-colors focus-visible:-outline-offset-3",
                isCurrent ? "bg-sign text-on-sign" : "text-ink hover:bg-zebra",
              )}
            >
              {view.label}
              {view.count !== undefined && <span className={isCurrent ? "font-normal" : "font-normal text-muted"}>{view.count}</span>}
            </Link>
          );
        })}
      </nav>
      {children && <div className="max-lg:w-full lg:pb-2">{children}</div>}
    </div>
  );
}
