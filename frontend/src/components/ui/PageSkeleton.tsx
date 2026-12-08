// The shape of a page while its data loads: a title and a table-like card, so nothing jumps.
export function PageSkeleton() {
  return (
    <div aria-busy="true" className="motion-safe:animate-pulse">
      <p className="sr-only" role="status">
        Loading…
      </p>
      <div className="mb-2 h-9 w-44 rounded-lg bg-primary-100" />
      <div className="mb-6 h-5 w-64 rounded bg-slate-200" />
      <div className="overflow-hidden rounded-xl bg-white shadow-card ring-1 ring-slate-900/5">
        <div className="h-12 bg-primary-50/80" />
        {Array.from({ length: 6 }, (_, row) => (
          <div key={row} className="flex items-center gap-3 border-t border-slate-100 px-4 py-3">
            <div className="size-11 rounded-lg bg-primary-100" />
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-slate-200" />
              <div className="h-4 w-16 rounded bg-primary-50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
